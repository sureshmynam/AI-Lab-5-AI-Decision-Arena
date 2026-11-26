"""
AI Decision Arena — Python Flask Backend API
Implements the deterministic Forward-Chaining Inference Engine, Working Memory,
Conflict Resolution (Priority -> Specificity -> Certainty Factor), and Local JSON Storage.
"""

from datetime import datetime, timezone
import json
import os
import time
from typing import Any, Dict, List, Set, Tuple
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
HISTORY_FILE = os.path.join(DATA_DIR, "decision_history.json")
os.makedirs(DATA_DIR, exist_ok=True)


def load_history() -> List[Dict[str, Any]]:
    if not os.path.exists(HISTORY_FILE):
        return []
    with open(HISTORY_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def save_history(records: List[Dict[str, Any]]) -> None:
    with open(HISTORY_FILE, "w", encoding="utf-8") as f:
        json.dump(records, f, indent=2)


def evaluate_condition(cond: Dict[str, Any], wm: Dict[str, Dict[str, Any]]) -> Tuple[bool, float]:
    fact = wm.get(cond["fact"])
    op = cond["operator"]
    target = cond["value"]

    if fact is None:
        return (op == "!=", 1.0 if op == "!=" else 0.0)

    actual = fact["value"]
    matched = False
    if op == "==":
        matched = actual == target
    elif op == "!=":
        matched = actual != target
    elif op == ">":
        matched = actual > target
    elif op == ">=":
        matched = actual >= target
    elif op == "<":
        matched = actual < target
    elif op == "<=":
        matched = actual <= target
    elif op == "in":
        matched = isinstance(target, list) and actual in target

    return (matched, fact["certainty"] if matched else 0.0)


def run_forward_chaining(
    domain: str,
    initial_inputs: List[Tuple[str, Any]],
    rules: List[Dict[str, Any]],
) -> Dict[str, Any]:
    start = time.perf_counter()
    wm: Dict[str, Dict[str, Any]] = {}
    initial_facts = []

    for key, val in initial_inputs:
        fact = {"key": key, "value": val, "source": "input", "certainty": 1.0}
        wm[key] = fact
        initial_facts.append(fact)

    domain_rules = [r for r in rules if r.get("domain") == domain and r.get("enabled", True)]
    fired_registry: Set[str] = set()
    matched_ids: Set[str] = set()
    fired_rules: List[Dict[str, Any]] = []
    steps: List[Dict[str, Any]] = []
    step_num = 1

    steps.append({
        "stepNumber": step_num,
        "cycle": 0,
        "stage": "Working Memory",
        "title": "Initialize Working Memory Facts",
        "summary": f"Loaded {len(initial_facts)} validated facts for {domain.upper()}.",
        "matchedRuleIds": [],
        "newlyDerivedFacts": initial_facts,
        "workingMemorySnapshot": {k: v["value"] for k, v in wm.items()},
    })
    step_num += 1

    for cycle in range(1, 41):
        agenda = []
        for rule in domain_rules:
            if rule["id"] in fired_registry:
                continue
            all_ok = True
            min_cf = 1.0
            for cond in rule["conditions"]:
                ok, cf = evaluate_condition(cond, wm)
                if not ok:
                    all_ok = False
                    break
                min_cf = min(min_cf, cf)
            if all_ok:
                matched_ids.add(rule["id"])
                agenda.append((rule, len(rule["conditions"]), min_cf))

        if not agenda:
            break

        steps.append({
            "stepNumber": step_num,
            "cycle": cycle,
            "stage": "Rule Matching",
            "title": f"Cycle {cycle}: Pattern Match Against Working Memory",
            "summary": f"Matched {len(agenda)} eligible rule(s).",
            "matchedRuleIds": [a[0]["id"] for a in agenda],
            "newlyDerivedFacts": [],
            "workingMemorySnapshot": {k: v["value"] for k, v in wm.items()},
        })
        step_num += 1

        # Conflict Resolution: Priority DESC, Specificity DESC, CF DESC, ID ASC
        agenda.sort(key=lambda x: (-x[0]["priority"], -x[1], -x[0]["certaintyFactor"], x[0]["id"]))
        winner_rule, winner_spec, winner_min_cf = agenda[0]

        steps.append({
            "stepNumber": step_num,
            "cycle": cycle,
            "stage": "Conflict Resolution",
            "title": f"Cycle {cycle}: Selected {winner_rule['id']}",
            "summary": f"Selected {winner_rule['id']} ({winner_rule['name']}) by priority & specificity.",
            "matchedRuleIds": [a[0]["id"] for a in agenda],
            "selectedRuleId": winner_rule["id"],
            "newlyDerivedFacts": [],
            "workingMemorySnapshot": {k: v["value"] for k, v in wm.items()},
        })
        step_num += 1

        fired_registry.add(winner_rule["id"])
        combined_cf = round(winner_min_cf * winner_rule["certaintyFactor"], 4)

        steps.append({
            "stepNumber": step_num,
            "cycle": cycle,
            "stage": "Rule Firing",
            "title": f"Cycle {cycle}: Fire {winner_rule['id']}",
            "summary": winner_rule["description"],
            "matchedRuleIds": [winner_rule["id"]],
            "selectedRuleId": winner_rule["id"],
            "newlyDerivedFacts": [],
            "workingMemorySnapshot": {k: v["value"] for k, v in wm.items()},
        })
        step_num += 1

        newly_derived = []
        for action in winner_rule["actions"]:
            existing = wm.get(action["fact"])
            eff_cf = combined_cf
            if existing and existing["source"] == "derived" and existing["value"] == action["value"]:
                eff_cf = round(existing["certainty"] + combined_cf * (1 - existing["certainty"]), 4)
            wm[action["fact"]] = {
                "key": action["fact"],
                "value": action["value"],
                "source": "derived",
                "certainty": eff_cf,
                "derivedByRuleId": winner_rule["id"],
            }
            newly_derived.append({"key": action["fact"], "value": action["value"], "certainty": eff_cf})

        if domain == "maintenance":
            has_warn = (
                wm.get("thermal_state", {}).get("value") == "Elevated"
                or wm.get("vibration_state", {}).get("value") == "Moderate Wear"
                or wm.get("load_state", {}).get("value") == "Overloaded"
                or wm.get("wear_interval", {}).get("value") == "Service Overdue"
                or wm.get("warning_trigger", {}).get("value") is True
            )
            if has_warn:
                wm["any_warning_indicator"] = {
                    "key": "any_warning_indicator",
                    "value": True,
                    "source": "derived",
                    "certainty": combined_cf,
                }

        fired_rules.append({
            "ruleId": winner_rule["id"],
            "ruleName": winner_rule["name"],
            "priority": winner_rule["priority"],
            "specificity": winner_spec,
            "certaintyFactor": winner_rule["certaintyFactor"],
            "combinedCertainty": combined_cf,
            "explanation": winner_rule["description"],
            "derivedFacts": [f"{a['fact']} = {a['value']}" for a in winner_rule["actions"]],
            "cycle": cycle,
        })

        steps.append({
            "stepNumber": step_num,
            "cycle": cycle,
            "stage": "Knowledge Update",
            "title": f"Cycle {cycle}: Assert Derived Facts",
            "summary": f"Asserted {', '.join(f['key'] + '=' + str(f['value']) for f in newly_derived)}.",
            "matchedRuleIds": [winner_rule["id"]],
            "selectedRuleId": winner_rule["id"],
            "newlyDerivedFacts": newly_derived,
            "workingMemorySnapshot": {k: v["value"] for k, v in wm.items()},
        })
        step_num += 1

    elapsed_ms = max(1.0, round((time.perf_counter() - start) * 1000, 2))
    return {
        "initialFacts": initial_facts,
        "finalFacts": list(wm.values()),
        "matchedRules": sorted(list(matched_ids)),
        "firedRules": fired_rules,
        "inferenceSteps": steps,
        "wm": wm,
        "executionTimeMs": elapsed_ms,
    }


def compute_confidence(fired_rules: List[Dict[str, Any]]) -> int:
    if not fired_rules:
        return 75
    cfs = [r["combinedCertainty"] for r in fired_rules]
    combined = cfs[0]
    for cf in cfs[1:]:
        combined = combined + cf * (1 - combined)
    avg = sum(cfs) / len(cfs)
    return min(99, max(50, round((0.65 * avg + 0.35 * combined) * 100)))


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "engine": "AI Decision Arena Forward-Chaining Flask API"})


@app.get("/api/history")
def get_history():
    return jsonify(load_history())


@app.post("/api/evaluate/loan")
def evaluate_loan():
    payload = request.get_json(force=True)
    inputs = payload["inputs"]
    rules = payload["rules"]

    r = 0.085 / 12
    n = 60
    est_emi = (inputs["loanAmount"] * r * ((1 + r) ** n)) / (((1 + r) ** n) - 1)
    dti = round(((inputs["existingMonthlyEmi"] + est_emi) / inputs["monthlyIncome"]) * 100, 2)
    lti = round(inputs["loanAmount"] / (inputs["monthlyIncome"] * 12), 2)

    trace = run_forward_chaining(
        "loan",
        [
            ("monthly_income", inputs["monthlyIncome"]),
            ("credit_score", inputs["creditScore"]),
            ("employment_type", inputs["employmentType"]),
            ("employment_duration_months", inputs["employmentDurationMonths"]),
            ("loan_amount", inputs["loanAmount"]),
            ("existing_monthly_emi", inputs["existingMonthlyEmi"]),
            ("estimated_new_emi", round(est_emi)),
            ("projected_dti", dti),
            ("loan_to_annual_income", lti),
        ],
        rules,
    )
    wm = trace["wm"]
    decision = str(wm.get("loan_decision", {}).get("value", "Conditional"))
    conf = compute_confidence(trace["firedRules"])
    record = {
        "id": f"DEC-{int(time.time() * 1000):X}",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "domain": "loan",
        "title": f"Loan Assessment · ${inputs['loanAmount']:,} ({decision})",
        "inputs": inputs,
        "initialFacts": trace["initialFacts"],
        "finalFacts": trace["finalFacts"],
        "matchedRules": trace["matchedRules"],
        "firedRules": trace["firedRules"],
        "inferenceSteps": trace["inferenceSteps"],
        "conclusion": {
            "status": decision,
            "label": f"Loan {decision}",
            "severity": "success" if decision == "Approved" else "warning" if decision == "Conditional" else "danger",
            "summary": f"Loan {decision} with {dti}% projected DTI and {conf}% confidence.",
            "confidence": conf,
            "recommendations": ["Proceed per deterministic underwriting output."],
            "fairnessNotes": ["Evaluated strictly on quantitative financial parameters."],
        },
        "executionTimeMs": trace["executionTimeMs"],
    }
    history = load_history()
    history.insert(0, record)
    save_history(history)
    return jsonify(record)


@app.post("/api/evaluate/traffic")
def evaluate_traffic():
    payload = request.get_json(force=True)
    inputs = payload["inputs"]
    rules = payload["rules"]

    ns = inputs["northDensity"] + inputs["southDensity"]
    ew = inputs["eastDensity"] + inputs["westDensity"]
    trace = run_forward_chaining(
        "traffic",
        [
            ("north_density", inputs["northDensity"]),
            ("south_density", inputs["southDensity"]),
            ("east_density", inputs["eastDensity"]),
            ("west_density", inputs["westDensity"]),
            ("ns_total_density", ns),
            ("ew_total_density", ew),
            ("ns_ew_delta", ns - ew),
            ("max_lane_density", max(inputs["northDensity"], inputs["southDensity"], inputs["eastDensity"], inputs["westDensity"])),
            ("emergency_present", inputs["emergencyPresent"]),
            ("emergency_direction", inputs["emergencyDirection"]),
        ],
        rules,
    )
    wm = trace["wm"]
    green_dir = str(wm.get("green_direction", {}).get("value", "North-South"))
    duration = int(wm.get("green_duration_sec", {}).get("value", 30))
    conf = compute_confidence(trace["firedRules"])
    record = {
        "id": f"DEC-{int(time.time() * 1000):X}",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "domain": "traffic",
        "title": f"Traffic Control · Green {green_dir}",
        "inputs": inputs,
        "initialFacts": trace["initialFacts"],
        "finalFacts": trace["finalFacts"],
        "matchedRules": trace["matchedRules"],
        "firedRules": trace["firedRules"],
        "inferenceSteps": trace["inferenceSteps"],
        "conclusion": {
            "status": green_dir,
            "label": f"Green: {green_dir}",
            "severity": "warning" if inputs["emergencyPresent"] else "success",
            "summary": f"Assigned GREEN signal to {green_dir} for {duration}s.",
            "confidence": conf,
            "recommendations": [f"Maintain GREEN phase on {green_dir} for {duration} seconds."],
            "metadata": {"greenDirection": green_dir, "greenDuration": duration},
        },
        "executionTimeMs": trace["executionTimeMs"],
    }
    history = load_history()
    history.insert(0, record)
    save_history(history)
    return jsonify(record)


@app.post("/api/evaluate/maintenance")
def evaluate_maintenance():
    payload = request.get_json(force=True)
    inputs = payload["inputs"]
    rules = payload["rules"]

    trace = run_forward_chaining(
        "maintenance",
        [
            ("temperature", inputs["temperature"]),
            ("vibration", inputs["vibration"]),
            ("production_load", inputs["productionLoad"]),
            ("operating_hours", inputs["operatingHours"]),
            ("machine_status", inputs["machineStatus"]),
        ],
        rules,
    )
    wm = trace["wm"]
    status = str(wm.get("maintenance_status", {}).get("value", "Normal"))
    conf = compute_confidence(trace["firedRules"])
    record = {
        "id": f"DEC-{int(time.time() * 1000):X}",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "domain": "maintenance",
        "title": f"Machine Telemetry · {status}",
        "inputs": inputs,
        "initialFacts": trace["initialFacts"],
        "finalFacts": trace["finalFacts"],
        "matchedRules": trace["matchedRules"],
        "firedRules": trace["firedRules"],
        "inferenceSteps": trace["inferenceSteps"],
        "conclusion": {
            "status": status,
            "label": f"Status: {status}",
            "severity": "success" if status == "Normal" else "warning" if status == "Warning" else "danger",
            "summary": f"Diagnostic status determined as {status} with {conf}% confidence.",
            "confidence": conf,
            "recommendations": ["Follow corrective maintenance checklist."],
        },
        "executionTimeMs": trace["executionTimeMs"],
    }
    history = load_history()
    history.insert(0, record)
    save_history(history)
    return jsonify(record)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
