import fs from "fs";
import path from "path";

export function convertJSONToCSV(filename = "contacts.json") {
  const filepath = path.join(path.dirname(import.meta.url.replace("file://", "")), filename);
  const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));

  if (!data || data.length === 0) {
    console.log("No data to convert");
    return;
  }

  // Get headers from first object
  const headers = Object.keys(data[0]);

  // Create CSV header row
  const csvHeader = headers.join(",");

  // Create CSV rows
  const csvRows = data.map(obj =>
    headers.map(header => {
      const value = obj[header];
      // Escape quotes and wrap in quotes if contains comma
      if (typeof value === 'string' && value.includes(",")) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    }).join(",")
  );

  // Combine header and rows
  const csvContent = [csvHeader, ...csvRows].join("\n");

  // Save to file
  const csvFilename = filename.replace(".json", ".csv");
  const csvFilepath = path.join(path.dirname(filepath), csvFilename);
  fs.writeFileSync(csvFilepath, csvContent);
  console.log(`CSV file saved to ${csvFilepath}`);
}


convertJSONToCSV('Alaska.json')