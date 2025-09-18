$(document).ready(function () {
	// Grab questions
	let total = 0;
	let score = 0;
	let streak = 0;
	let isPrevCorrect = true;
	let hiscore = localStorage.getItem("hiscore") || 0;

	const successAudio = new Audio("./assets/correct-6033.mp3");
	const failAudio = new Audio("./assets/wronganswer-37702.mp3");
	const pressAudio = new Audio("./assets/button-pressed-38129.mp3");

	const terms = $.getJSON("terms.json", function (data) {
		let n = 0;
		setInterval(() => {
			n++;

			$("#elapsed").text(formatElapsed(n));
		}, 1000);

		$("#hiscore").text(hiscore);

		const entries = Object.entries(data.mstc);
		let disposableEntries = [];

		function nextQuestion() {
			let curelapsed = 0;
			let currentElapsed = setInterval(() => {
				curelapsed++;
				$("#current").text(formatElapsed(curelapsed));
			}, 1000);

			if (disposableEntries.length === 0) {
				disposableEntries = [...entries];
				shuffleArray(disposableEntries);
			}

			const shallowEntries = [...entries];
			shuffleArray(shallowEntries);

			const [term, definition] = disposableEntries.pop();
			const randomTerms = shallowEntries
				.filter(([t]) => t !== term)
				.slice(0, 3);

			const options = [term, ...randomTerms.map(([t]) => t)];
			shuffleArray(options);

			$("#info_pane").html(definition);
			options.forEach((opt, i) => {
				$(`#choice_${i + 1}`)
					.text(opt)
					.addClass("bg-info-subtle text-info-emphasis border-info")
					.removeClass(
						"bg-success-subtle text-success-emphasis border-success bg-danger-subtle text-danger-emphasis border-danger"
					)
					.on("click", function () {
						clearInterval(currentElapsed);
						curelapsed = 10;
						$("#current_txt").text("Next in");
						currentElapsed = setInterval(() => {
							$("#current").text(`${curelapsed} s`);
							curelapsed--;
						}, 1000);

						$("#current").text(formatElapsed(curelapsed));
						total++;

						if (opt === term) {
							// play success sound
							successAudio.play();

							score++;

							if (isPrevCorrect) {
								streak++;
							} else {
								streak = 1;
								isPrevCorrect = true;
							}

							if (hiscore < score) {
								hiscore = score;
								localStorage.setItem("hiscore", hiscore);
								$("#hiscore").text(hiscore);
							}

							$(this)
								.addClass(
									"bg-success-subtle text-success-emphasis border-success"
								)
								.removeClass("bg-info-subtle text-info-emphasis border-info");
						} else {
							failAudio.play();
							isPrevCorrect = false;
							streak = 0;

							$(this)
								.addClass("bg-danger-subtle text-danger-emphasis border-danger")
								.removeClass("bg-info-subtle text-info-emphasis border-info");
							// Highlight the correct answer
							options.forEach((o, j) => {
								if (o === term) {
									$(`#choice_${j + 1}`)
										.addClass(
											"bg-success-subtle text-success-emphasis border-success"
										)
										.removeClass(
											"bg-info-subtle text-info-emphasis border-info"
										);
								}
							});
						}

						// Disable all buttons
						options.forEach((o, j) => {
							$(`#choice_${j + 1}`).off("click");
						});

						// Update score display
						$("#score").text(`${score} / ${total}`);
						$("#streak").text(streak);

						// Wait a moment and then load the next question
						const d = setTimeout(() => {
							clearInterval(currentElapsed);
							$("#skip").off("click");
							$("#current_txt").text("Current");
							nextQuestion();
						}, 11_000);

						// Allow skipping to next question
						$("#skip").on("click", () => {
							pressAudio.play();
							clearInterval(d);
							clearInterval(currentElapsed);
							$("#skip").off("click");
							$("#current_txt").text("Current");
							nextQuestion();
						});
					});
			});
		}

		nextQuestion();
	});

	function shuffleArray(array) {
		for (let i = array.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[array[i], array[j]] = [array[j], array[i]];
		}
	}

	function formatElapsed(seconds) {
		const hrs = Math.floor(seconds / 3600);
		const mins = Math.floor((seconds % 3600) / 60);
		const secs = seconds % 60;

		return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
	}
});

// $(document).ready(function () {
// 	// Initialize keyboard
// 	$("#keyboard_pane");

// 	const key = (
// 		primary,
// 		secondary = "",
// 		width = "2.5rem",
// 		btncls = "btn-secondary"
// 	) =>
// 		$("<button></button>")
// 			.css({
// 				height: "3rem",
// 				width,
// 			})
// 			.attr({
// 				type: "button",
// 			})
// 			.addClass(
// 				"btn d-flex flex-column m-1 align-items-center justify-content-center " +
// 					btncls
// 			)
// 			.append([
// 				$("<span></span>").addClass("w-100 text-end fs-6").html(secondary),
// 				$("<span></span>").addClass("text-center fs-5").html(primary),
// 			]);

// 	// showKeyboardLayout1();

// 	function showKeyboardLayout1() {
// 		"QWERTYUIOP".split("").forEach(function (char, i) {
// 			key(char, i).appendTo("#kpane_r1");
// 		});

// 		"ASDFGHJKL".split("").forEach(function (char) {
// 			key(char).appendTo("#kpane_r2");
// 		});

// 		[
// 			$("<i></i>").addClass("bi bi-shift"),
// 			..."ZXCVBNM".split(""),
// 			$("<i></i>").addClass("bi bi-backspace"),
// 		].forEach(function (char) {
// 			const width = typeof char === "string" ? "2.5rem" : "4.5rem";
// 			key(char, "", width).appendTo("#kpane_r3");
// 		});

// 		[
// 			"?123",
// 			",",
// 			$("<i></i>").addClass("bi bi-emoji-laughing"),
// 			"                ",
// 			".",
// 			$("<i></i>").addClass("bi bi-arrow-return-left"),
// 		].forEach(function (char, i) {
// 			switch (i) {
// 				case 0:
// 					key(char, "", "4.5rem").appendTo("#kpane_r4");
// 					break;
// 				case 1:
// 				case 2:
// 				case 4:
// 					key(char, "", "2.5rem").appendTo("#kpane_r4");
// 					break;
// 				case 5:
// 					key(char, "", "3.5rem", "btn-primary").appendTo("#kpane_r4");
// 					break;
// 				case 3:
// 					key(char, "", "12.5rem").appendTo("#kpane_r4");
// 					break;
// 			}
// 		});
// 	}
// });
