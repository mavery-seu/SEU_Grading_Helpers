document.getElementById("survey-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const input = document.getElementById("csv-file").files[0];

  document.getElementById("survey-title").innerHTML = input.name;

  const reader = new FileReader();

  reader.onload = function (e) {
    const csv_info = e.target.result;

    console.log(e.target.result);

    create_cards(csv_info);
  };

  reader.readAsText(input);
});

function create_cards(csv_info) {
	array = CSVToArray(csv_info)

	headers = array[0]
	questions = [];

	question_selector = document.getElementById("question-select");
	question_selector.style.fontSize = "16px";
	questions_in_selector = question_selector.children.length;

	// add to the assignment selection dropdown
	for (var i = 4; i < headers.length - 4; i += 2) {
		headers[i] = headers[i].split(": ")[1];
		console.log(headers[i]);

		if(questions_in_selector ==  0) {
			option = document.createElement("OPTION");
			option.text = headers[i];
			option.value = headers[i];

			question_selector.appendChild(option);
		}

		questions[headers[i]] = []
	}

	question_keys = Object.keys(questions);
	for (var i = 1; i < array.length; i++) {
		line = array[i];
		name = line[0];

		if(name != "") {
			for(var q_index = 0; q_index < question_keys.length; q_index++) {
				question_key = question_keys[q_index];
				header_index = headers.indexOf(question_key)

				answer = line[header_index];
				if(answer == "" || answer == " " || answer == "  ") {
					answer = "NOT ANSWERED";
					console.log(answer);
				}

				if(header_index != -1) {
					tuple = {
						"name" : name,
						"answer" : answer
					}

					questions[question_key].push(tuple);
				}
			}
		}
	}

	answers = questions[question_selector.value]
	table = document.getElementById("answer-table");
	table.innerHTML = "";
	row_index = -1;

	answers.sort(function (first, second) {
	   if (first.name < second.name) {
	      return -1;
	   }
	   if (first.name > second.name) {
	      return 1;
	   }
	   return 0;
	});

	for(var i = 0; i < answers.length; i++) {
		if(i % 2 == 0) {
			table.insertRow();
			row_index++;
		}

		row = table.rows[row_index];
		let answer = answers[i].answer

		answer_cell = document.createElement("TD");

		answer_cell_header = document.createElement("SPAN");
		answer_cell_header.innerHTML = answers[i].name;
		answer_cell_header.style.fontWeight = "bold";
		answer_cell_header.style.fontSize = "20px";
		answer_cell_header.style.marginBottom = "15px";

		answer_cell_contents = document.createElement("SPAN");
		answer_cell_contents.innerHTML = answer;

		if (answer == undefined || answer.includes("undefined")) {
			answer_cell.style.backgroundColor = "gray";
		}

		answer_cell.appendChild(answer_cell_header);
		answer_cell.appendChild(document.createElement("BR"));

		hr = document.createElement("HR");
		hr.style.borderColor = "black";
		answer_cell.appendChild(hr);

		answer_cell.appendChild(answer_cell_contents);

		row.appendChild(answer_cell);
	}
}



// ref: http://stackoverflow.com/a/1293163/2343
// This will parse a delimited string into an array of
// arrays. The default delimiter is the comma, but this
// can be overriden in the second argument.
function CSVToArray( strData, strDelimiter ){
	// Check to see if the delimiter is defined. If not,
	// then default to comma.
	strDelimiter = (strDelimiter || ",");

	// Create a regular expression to parse the CSV values.
	var objPattern = new RegExp(
		(
			// Delimiters.
			"(\\" + strDelimiter + "|\\r?\\n|\\r|^)" +

			// Quoted fields.
			"(?:\"([^\"]*(?:\"\"[^\"]*)*)\"|" +

			// Standard fields.
			"([^\\" + strDelimiter + "\\r\\n]*))"
		),
		"gi"
		);


	// Create an array to hold our data. Give the array
	// a default empty first row.
	var arrData = [[]];

	// Create an array to hold our individual pattern
	// matching groups.
	var arrMatches = null;


	// Keep looping over the regular expression matches
	// until we can no longer find a match.
	while (arrMatches = objPattern.exec( strData )){

		// Get the delimiter that was found.
		var strMatchedDelimiter = arrMatches[ 1 ];

		// Check to see if the given delimiter has a length
		// (is not the start of string) and if it matches
		// field delimiter. If id does not, then we know
		// that this delimiter is a row delimiter.
		if (
			strMatchedDelimiter.length &&
			strMatchedDelimiter !== strDelimiter
			){

			// Since we have reached a new row of data,
			// add an empty row to our data array.
			arrData.push( [] );

		}

		var strMatchedValue;

		// Now that we have our delimiter out of the way,
		// let's check to see which kind of value we
		// captured (quoted or unquoted).
		if (arrMatches[ 2 ]){

			// We found a quoted value. When we capture
			// this value, unescape any double quotes.
			strMatchedValue = arrMatches[ 2 ].replace(
				new RegExp( "\"\"", "g" ),
				"\""
				);

		} else {

			// We found a non-quoted value.
			strMatchedValue = arrMatches[ 3 ];

		}


		// Now that we have our value string, let's add
		// it to the data array.
		arrData[ arrData.length - 1 ].push( strMatchedValue );
	}

	// Return the parsed data.
	return( arrData );
}