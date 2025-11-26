import fs from "fs";
import path from "path";

export async function saveContactsToJSON(contacts, filename = "contacts.json") {
  const filepath = path.join(path.dirname(import.meta.url.replace("file://", "")), filename.split(' ').join(''));
  fs.writeFileSync(filepath, JSON.stringify(contacts));
  console.log(`Contacts saved to ${filepath}`);
}

export function getJSONLength(filename = "contacts.json") {
  const filepath = path.join(path.dirname(import.meta.url.replace("file://", "")), filename);
  const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
  return data.length;
}

export function deduplicateJSON(filename = "contacts.json") {
  const filepath = path.join(path.dirname(import.meta.url.replace("file://", "")), filename);
  const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));

  const seen = new Set();
  const unique = [];

  data.forEach(contact => {
    if (!seen.has(contact.url)) {
      seen.add(contact.url);
      unique.push(contact);
    }
  });

  // Save deduplicated data back to file
  fs.writeFileSync(filepath, JSON.stringify(unique, null, 2));
  console.log(`Deduplicated ${filename}: ${data.length} -> ${unique.length} contacts`);
  return unique;
}



export async function delay(seconds) {
  return new Promise((resolve) => setTimeout(resolve, seconds * 1000));
}


export default { saveContactsToJSON }