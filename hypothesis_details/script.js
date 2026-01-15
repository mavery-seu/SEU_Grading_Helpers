NAME_INDEX = 1;
PAGE_INDEX = 2;
TYPE_INDEX = 5;
QUOTE_INDEX = 6;
COMMENT_INDEX = 7;

ANNOTATION = "Annotation";
REPLY = "Reply";

document.getElementById("annotations-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const input = document.getElementById("csv-file").files[0];

 // document.getElementById("annotations-title").innerHTML = input.name;

  const reader = new FileReader();

  reader.onload = function (e) {
    const csv_info = e.target.result;

    console.log(e.target.result);

    create_cards(csv_info);
  };

  reader.readAsText(input);
});

function create_cards(csv_info) {
	array = CSVToArray(csv_info);

	headers = array[0];
	
	annotation_details = {};
	annotations = [];

	for (var row = 1; row < array.length; row++) {
		let row_details = array[row];

		let name = row_details[NAME_INDEX];

		if (!(name in annotation_details)) {
			annotation_details[name] = {
				"annotation_count": 0,
				"reply_count": 0
			};
		}

		let type = row_details[TYPE_INDEX];
		if (type == ANNOTATION) {
			annotation_details[name]["annotation_count"] += 1;

			let annotation = {
				"name": name,
				"page": row_details[PAGE_INDEX],
				"quote": row_details[QUOTE_INDEX],
				"comment": row_details[COMMENT_INDEX]
			}

			if (annotation.quote == "") {
				annotation.quote = "📸";
			}

			annotations.push(annotation);
		} else if (type == REPLY) {
			annotation_details[name]["reply_count"] += 1;
		}
	}

	let annotation_count_table = document.getElementById("annotation-counts-table"); 
	let student_names = Object.keys(annotation_details).sort();
	for (var index = 0; index < student_names.length; index++) {
		student_name = student_names[index];

		let row = document.createElement("TR");
		annotation_count_table.appendChild(row);

		row.innerHTML = `
			<td>
				<p class="name-count">${student_name}</p>
			</td>
			<td>
				<div>
					<span>📝: </span>${annotation_details[student_name]["annotation_count"]}<br>
					<span>💬: </span>${annotation_details[student_name]["reply_count"]}
				</div>
			</td>
		`;
	}

	annotations.sort((a, b) => a.page - b.page);
	console.log(annotations);

	annotations_table = document.getElementById("annotations-table");
	for (var index = 0; index < annotations.length; index++) {
		annotation_info = annotations[index];

		let row = document.createElement("TR");
		annotations_table.appendChild(row);

		row.innerHTML = `
			<td class="number">
				<p><b>${index + 1})</b> pg. ${annotation_info.page}<p>
			</td>
			<td>
				<div>
					<p class="page">"${annotation_info.quote}"</p>
					<p class="comment">${annotation_info.comment}</p>
					<p class="name-annotation">- ${annotation_info.name}</p>
				</div>
			</td>
		`;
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