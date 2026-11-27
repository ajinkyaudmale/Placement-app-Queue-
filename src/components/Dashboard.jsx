import { useEffect, useReducer, useRef, useState } from "react";
import { gsap } from "gsap";
import SinglyLinkedList from "../ds/SinglyLinkedList.js";

const CAPACITY = 5; // seats for the placement drive; overflow goes to the waiting list
const STUDENTS_STORAGE_KEY = "placement_students";

function loadStudents() {
	try {
		const stored = JSON.parse(localStorage.getItem(STUDENTS_STORAGE_KEY));
		return {
			registered: Array.isArray(stored?.registered) ? stored.registered : [],
			waiting: Array.isArray(stored?.waiting) ? stored.waiting : [],
		};
	} catch {
		return { registered: [], waiting: [] };
	}
}

function saveStudents(registered, waiting) {
	localStorage.setItem(
		STUDENTS_STORAGE_KEY,
		JSON.stringify({
			registered: registered.toArray(),
			waiting: waiting.toArray(),
		}),
	);
}

function validate(name, roll) {
	if (!name) return "Student name is required.";
	if (!/^[A-Za-z][A-Za-z .'-]{1,49}$/.test(name)) {
		return "Name must be 2-50 characters and contain letters only.";
	}
	if (!roll) return "Roll number is required.";
	if (!/^[A-Za-z0-9-]{3,15}$/.test(roll)) {
		return "Roll number must be 3-15 characters (letters, numbers, hyphen).";
	}
	return null;
}

/** Visual chain of the linked list: [HEAD] -> [roll] -> [roll] -> NULL */
function Chain({ items, emptyText }) {
	if (items.length === 0) return <p className="chain-empty">{emptyText}</p>;
	return (
		<div className="chain" aria-label="Linked list nodes">
			{items.map((s, i) => (
				<span className="chain-item" key={s.roll}>
					<span className="node">
						{i === 0 && <em className="tag">HEAD</em>}
						{i === items.length - 1 && (
							<em className="tag tag-tail">TAIL</em>
						)}
						{s.roll}
					</span>
					<span className="arrow" aria-hidden="true">
						&rarr;
					</span>
				</span>
			))}
			<span className="node node-null">NULL</span>
		</div>
	);
}

export default function Dashboard({ user, onLogout }) {
	// The two data structures live in refs so they persist across renders.
	const registered = useRef(new SinglyLinkedList());
	const waiting = useRef(new SinglyLinkedList());
	const [, refresh] = useReducer((n) => n + 1, 0);
	const pageRef = useRef(null);
	const initialStudents = useRef(loadStudents());

	if (
		initialStudents.current.registered.length > 0 ||
		initialStudents.current.waiting.length > 0
	) {
		initialStudents.current.registered.forEach((student) =>
			registered.current.append(student),
		);
		initialStudents.current.waiting.forEach((student) =>
			waiting.current.append(student),
		);
		initialStudents.current = { registered: [], waiting: [] };
	}

	const [name, setName] = useState("");
	const [roll, setRoll] = useState("");
	const [query, setQuery] = useState("");
	const [searchResult, setSearchResult] = useState(null); // null | {status, ...}
	const [feedback, setFeedback] = useState(null); // {type, text}
	const [addError, setAddError] = useState("");

	const say = (type, text) => setFeedback({ type, text });

	useEffect(() => {
		const context = gsap.context(() => {
			gsap.from(".brand-logo", {
				scale: 0.6,
				rotation: -12,
				opacity: 0,
				duration: 0.7,
				ease: "back.out(1.8)",
			});
			gsap.from("[data-animate]", {
				y: 18,
				opacity: 0,
				duration: 0.55,
				stagger: 0.08,
				ease: "power3.out",
			});
		}, pageRef);

		return () => context.revert();
	}, []);

	const handleAdd = (e) => {
		e.preventDefault();
		const cleanName = name.trim().replace(/\s+/g, " ");
		const cleanRoll = roll.trim().toUpperCase();

		const problem = validate(cleanName, cleanRoll);
		if (problem) {
			setAddError(problem);
			return;
		}

		if (
			registered.current.searchByRoll(cleanRoll) ||
			waiting.current.searchByRoll(cleanRoll)
		) {
			const duplicateError = `Roll number ${cleanRoll} is already registered.`;
			setAddError(duplicateError);
			return;
		}

		const student = {
			name: cleanName,
			roll: cleanRoll,
			time: new Date().toLocaleTimeString(),
		};

		if (registered.current.size() < CAPACITY) {
			registered.current.append(student);
			say("ok", `${cleanName} (${cleanRoll}) registered successfully.`);
		} else {
			waiting.current.append(student);
			say(
				"warn",
				`Registration is full. ${cleanName} (${cleanRoll}) added to waiting list at position ${waiting.current.size()}.`,
			);
		}

		saveStudents(registered.current, waiting.current);
		setAddError("");
		setName("");
		setRoll("");
		setSearchResult(null);
		refresh();
	};

	const handleSearch = (e) => {
		e.preventDefault();
		const key = query.trim().toUpperCase();
		if (!key) {
			setSearchResult(null);
			return say("error", "Enter a roll number to search.");
		}

		const inReg = registered.current.searchByRoll(key);
		if (inReg) {
			setSearchResult({ status: "registered", ...inReg });
			return say("ok", `Found ${key} in the registered list.`);
		}
		const inWait = waiting.current.searchByRoll(key);
		if (inWait) {
			setSearchResult({ status: "waiting", ...inWait });
			return say("warn", `Found ${key} in the waiting list.`);
		}
		setSearchResult({ status: "none", roll: key });
		say("error", `No student found with roll number ${key}.`);
	};

	const clearSearch = () => {
		setQuery("");
		setSearchResult(null);
	};

	const handleDelete = (student, listName) => {
		if (
			!window.confirm(
				`Delete registration of ${student.name} (${student.roll})?`,
			)
		)
			return;

		if (listName === "registered") {
			registered.current.removeByRoll(student.roll);
			// A seat opened up: promote the first student from the waiting list
			const promoted = waiting.current.removeFirst();
			if (promoted) {
				registered.current.append(promoted);
				say(
					"ok",
					`Deleted ${student.roll}. ${promoted.name} (${promoted.roll}) moved from waiting list to registered.`,
				);
			} else {
				say(
					"ok",
					`Registration of ${student.name} (${student.roll}) deleted.`,
				);
			}
		} else {
			waiting.current.removeByRoll(student.roll);
			say(
				"ok",
				`${student.name} (${student.roll}) removed from the waiting list.`,
			);
		}
		saveStudents(registered.current, waiting.current);
		setSearchResult(null);
		refresh();
	};

	const regList = registered.current.toArray();
	const waitList = waiting.current.toArray();
	const total = registered.current.size();
	const waitCount = waiting.current.size();

	const renderTable = (rows, listName) => (
		<table>
			<thead>
				<tr>
					<th>#</th>
					<th>Roll No.</th>
					<th>Name</th>
					<th>Time</th>
					<th aria-label="Actions" />
				</tr>
			</thead>
			<tbody>
				{rows.map((s, i) => (
					<tr
						key={s.roll}
						className={
							searchResult?.data?.roll === s.roll ? "hit" : ""
						}
					>
						<td>{i + 1}</td>
						<td className="mono">{s.roll}</td>
						<td>{s.name}</td>
						<td className="muted">{s.time}</td>
						<td>
							<button
								className="btn btn-small"
								onClick={() => handleDelete(s, listName)}
							>
								Delete
							</button>
						</td>
					</tr>
				))}
			</tbody>
		</table>
	);

	return (
		<div className="page" ref={pageRef}>
			<header className="topbar" data-animate>
				<div className="brand">
					<div className="brand-logo" aria-label="Placement Portal logo">
						<span>P</span>
						<i aria-hidden="true"></i>
					</div>
					<h1>Placement Hub</h1>
				</div>
				<div className="user">
					<span className="user-avatar" aria-hidden="true">
						{String(user).charAt(0).toUpperCase()}
					</span>
					<span className="user-details">
						<span className="muted">Signed in as</span>
						<strong>{user}</strong>
					</span>
					<button className="btn btn-small" onClick={onLogout}>
						Log out
					</button>
				</div>
			</header>

			<section className="stats" id="overview" data-animate>
				<div className="stat">
					<span className="stat-n">{total}</span>
					<span>Registered students</span>
				</div>
				<div className="stat">
					<span className="stat-n">{waitCount}</span>
					<span>On waiting list</span>
				</div>
				<div className="stat">
					<span className="stat-n">
						{Math.max(CAPACITY - total, 0)}
					</span>
					<span>Seats left of {CAPACITY}</span>
				</div>
			</section>

			{feedback && (
				<p className={`msg msg-${feedback.type}`} role="status">
					{feedback.text}
				</p>
			)}

			<div className="grid">
				<section className="panel" data-animate>
					<h2>Add registration</h2>
					<form onSubmit={handleAdd} noValidate>
						{addError && (
							<div className="error-box" role="alert" aria-live="assertive">
								<span aria-hidden="true">!</span>
								<div>
									<strong>Unable to add registration</strong>
									<p>{addError}</p>
								</div>
							</div>
						)}
						<label htmlFor="name">Student name</label>
						<input
							id="name"
							value={name}
							onChange={(e) => {
								setName(e.target.value);
								if (addError) setAddError("");
							}}
							placeholder="e.g. Aarav Sharma"
						/>
						<label htmlFor="roll">Roll number</label>
						<input
							id="roll"
							value={roll}
							onChange={(e) => {
								setRoll(e.target.value);
								if (addError) setAddError("");
							}}
							placeholder="e.g. 23CS101"
						/>
						<button
							className="btn btn-primary btn-block"
							type="submit"
						>
							Add
						</button>
					</form>
				</section>

				<section className="panel" data-animate>
					<h2>Search by roll number</h2>
					<form onSubmit={handleSearch} className="row" noValidate>
						<input
							aria-label="Roll number to search"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							placeholder="Enter roll number"
						/>
						<button className="btn btn-primary" type="submit">
							Search
						</button>
						<button
							className="btn"
							type="button"
							onClick={clearSearch}
						>
							Clear
						</button>
					</form>

					{searchResult && searchResult.status !== "none" && (
						<div className="result">
							<p>
								<strong>{searchResult.data.name}</strong>{" "}
								&middot;{" "}
								<span className="mono">
									{searchResult.data.roll}
								</span>
							</p>
							<p className="muted">
								{searchResult.status === "registered"
									? "Registered"
									: "Waiting list"}{" "}
								&middot; node position {searchResult.index + 1}{" "}
								&middot; compared {searchResult.index + 1}{" "}
								node(s)
							</p>
						</div>
					)}
					{searchResult?.status === "none" && (
						<div className="result">
							<p>
								No record for{" "}
								<span className="mono">
									{searchResult.roll}
								</span>
								.
							</p>
						</div>
					)}
				</section>
			</div>

			<section className="panel" id="registered">
				<h2>
					Registered students <span className="count">{total}</span>
				</h2>
				{regList.length === 0 ? (
					<p className="empty">
						No registrations yet. Add the first student above.
					</p>
				) : (
					renderTable(regList, "registered")
				)}
				<h3>List structure</h3>
				<Chain
					items={regList}
					emptyText="head &rarr; NULL (empty list)"
				/>
			</section>

			<section className="panel" id="waiting-list">
				<h2>
					Waiting list <span className="count">{waitCount}</span>
				</h2>
				{waitList.length === 0 ? (
					<p className="empty">
						Waiting list is empty. Students join it once all{" "}
						{CAPACITY} seats are taken.
					</p>
				) : (
					renderTable(waitList, "waiting")
				)}
				<h3>List structure</h3>
				<Chain
					items={waitList}
					emptyText="head &rarr; NULL (empty list)"
				/>
			</section>
		</div>
	);
}
