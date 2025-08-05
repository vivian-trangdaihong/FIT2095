const http = require("http");
const fs = require("fs");
const path = require("path");

/**
 * @param {day} d
 * @param {month} m
 * @param {year} y
 * @returns week number since July 24, 2025; returns -1 if before semester start
 */
function getDaysDiff(d, m, y) {
  let returnValue = -1;
  let currentDay = new Date();
  currentDay.setDate(parseInt(d));
  currentDay.setMonth(parseInt(m) - 1);
  currentDay.setFullYear(parseInt(y));

  let firstDay = new Date(2025, 6, 24); // July = 6
  if (currentDay >= firstDay) {
    const diffDays = Math.floor((currentDay - firstDay) / (1000 * 60 * 60 * 24));
    returnValue = Math.floor(diffDays / 7) + 1;
  }
  return returnValue;
}

http.createServer((req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = requestUrl.pathname;

  // Special dynamic route: /whichweek
  if (pathname === "/whichweek") {
    const d = requestUrl.searchParams.get("d");
    const m = requestUrl.searchParams.get("m");
    const y = requestUrl.searchParams.get("y");

    if (!d || !m || !y) {
      res.writeHead(400, { "Content-Type": "text/plain" });
      res.end("Missing query parameters.");
      return;
    }

    const week = getDaysDiff(d, m, y);
    res.writeHead(200, { "Content-Type": "text/plain" });
    if (week === -1) {
      res.end("Error: Date is before semester start.");
    } else if (week > 14) {
      res.end("Error: Date is after week 14.");
    } else {
      res.end(`Week ${week} of semester.`);
    }
    return;
  }

  // Special dynamic route: /run
  if (pathname === "/run") {
    //console.log("testing");
    const n1 = parseFloat(requestUrl.searchParams.get("n1"));
    const n2 = parseFloat(requestUrl.searchParams.get("n2"));
    const opt = requestUrl.searchParams.get("opt");

    let result;
    switch (opt) {
      case "add":
        result = n1 + n2;
        break;
      case "sub":
        result = n1 - n2;
        break;
      case "multi":
        result = n1 * n2;
        break;
      case "div":
        result = n2 !== 0 ? n1 / n2 : "Error: Division by zero";
        break;
      default:
        result = "Invalid operation. Use add, sub, multi, or div.";
    }

    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(`<h1>the result is ${result}</h1>`);
    return;
  }

  // Static file routing
  let fileName = "";
  switch (pathname) {
    case "/":
      fileName = "./extraTask/index2.html";
      break;
    case "/Assessments":
      fileName = "./extraTask/Assessments.html";
      break;
    case "/Topics":
      fileName = "./extraTask/Topics.html";
      break;
    default:
      fileName = "./extraTask/404.html";
      break;
  }

  fs.readFile(fileName, (err, data) => {
    if (err) {
      res.writeHead(500, { "Content-Type": "text/plain" });
      res.end("Internal Server Error");
    } else {
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(data);
    }
  });
}).listen(8080);

console.log("Server running at http://localhost:8080/");