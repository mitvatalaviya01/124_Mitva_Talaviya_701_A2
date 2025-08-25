
window.onload = function() {
	fetchLeaves();
	document.getElementById('leaveForm').onsubmit = async function(e) {
		e.preventDefault();
		const form = e.target;
			const res = await fetch('/api/leave', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				date: form.date.value,
				reason: form.reason.value
			})
		});
		const data = await res.json();
		alert(data.msg);
		fetchLeaves();
	};
};

async function fetchLeaves() {
	const res = await fetch('/api/leaves');
	const leaves = await res.json();
	const list = document.getElementById('leaveList');
	list.innerHTML = '';
	leaves.forEach(l => {
		const li = document.createElement('li');
		li.innerText = `${new Date(l.date).toLocaleDateString()} - ${l.reason} (Granted: ${l.grant})`;
		list.appendChild(li);
	});
}
