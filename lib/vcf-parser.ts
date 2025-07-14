import type { Contact } from "@/types"

const getCharacterMappings = (): { [key: string]: string } => {
  return {
    "Ø§": "ا",
    "Ø£": "أ",
    Øإ: "إ",
    "Ø¢": "آ",
    "Ø¨": "ب",
    Øª: "ت",
    "Ø«": "ث",
    "Ø¬": "ج",
    "Ø­": "ح",
    "Ø®": "خ",
    "Ø¯": "د",
    "Ø°": "ذ",
    "Ø±": "ر",
    "Ø²": "ز",
    "Ø³": "س",
    "Ø´": "ش",
    Øµ: "ص",
    "Ø¶": "ض",
    Ø·: "ط",
    "Ø¸": "ظ",
    "Ø¹": "ع",
    Øº: "غ",
    "Ù ": "ف",
    "Ù‚": "ق",
    Ùƒ: "ك",
    "Ù„": "ل",
    "Ù…": "م",
    "Ù†": "ن",
    "Ù‡": "ه",
    Ùˆ: "و",
    ÙŠ: "ي",
    "Ø©": "ة",
    "Ø¡": "ء",
    "Ø¤": "ؤ",
    "Ø¦": "ئ",
    "Ù‹": "ى",
  }
}

export const fixUTF8Encoding = (text: string): string => {
  if (!text) return ""
  let result = text
  if (/[À-ÖØ-öþÿ\u0080-\u00FF]/.test(result)) {
    try {
      const bytes: number[] = []
      for (let i = 0; i < result.length; i++) {
        bytes.push(result.charCodeAt(i) & 0xff)
      }
      const uint8Array = new Uint8Array(bytes)
      const decoder = new TextDecoder("utf-8", { fatal: true })
      const decoded = decoder.decode(uint8Array)
      if (/[\u0600-\u06FF]/.test(decoded)) {
        result = decoded
      }
    } catch (e) {
      /* Decoding failed */
    }
  }
  const mappings = getCharacterMappings()
  for (const [wrong, correct] of Object.entries(mappings)) {
    const escapedWrong = wrong.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    try {
      result = result.replace(new RegExp(escapedWrong, "g"), correct)
    } catch (reError) {
      /* Regex error */
    }
  }
  return result.trim()
}

export const readFileWithEncodingFix = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        let content = e.target?.result as string
        content = fixUTF8Encoding(content)
        resolve(content)
      } catch (error) {
        reject(error)
      }
    }
    reader.onerror = reject
    reader.readAsText(file, "UTF-8")
  })
}

export const decodeVCardText = (text: string): string => {
  if (!text) return ""
  let currentText = text
  currentText = fixUTF8Encoding(currentText)
  currentText = currentText.replace(/\r?\n[\s\t]+/g, "")
  currentText = currentText.replace(/=\r?\n/g, "")
  if (currentText.includes("=")) {
    try {
      currentText = currentText.replace(/=([0-9A-F]{2})/gi, (match, hex) =>
        String.fromCharCode(Number.parseInt(hex, 16)),
      )
      currentText = fixUTF8Encoding(currentText)
    } catch (e) {
      /* quoted-printable error */
    }
  }
  currentText = currentText.replace(/=+$/, "").replace(/=\s/g, " ")
  if (currentText.includes("%")) {
    try {
      currentText = decodeURIComponent(currentText)
      currentText = fixUTF8Encoding(currentText)
    } catch (e) {
      try {
        currentText = currentText.replace(/%([0-9A-F]{2})/gi, (match, hex) =>
          String.fromCharCode(Number.parseInt(hex, 16)),
        )
        currentText = fixUTF8Encoding(currentText)
      } catch (e2) {
        /* manual URI decode error */
      }
    }
  }
  try {
    const textarea = document.createElement("textarea")
    textarea.innerHTML = currentText
    textarea.value = currentText // Ensure value is set for proper decoding
    currentText = textarea.value
  } catch (e) {
    currentText = currentText
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
  }
  currentText = currentText
    .replace(/\\n/gi, "\n")
    .replace(/\\N/gi, "\n")
    .replace(/\\;/g, ";")
    .replace(/\\,/g, ",")
    .replace(/\\\\/g, "\\")
  currentText = currentText.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFD]/g, "").trim()
  return currentText
}

export const parseVCF = (content: string): Contact[] => {
  const parsedContacts: Contact[] = []
  const normalizedContent = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim()
  const vcardBlocks = normalizedContent.split(/BEGIN:VCARD/i)
  const now = Date.now()

  vcardBlocks.forEach((block, index) => {
    if (
      index === 0 &&
      !block.trim().toUpperCase().endsWith("END:VCARD") &&
      !block.toUpperCase().includes("BEGIN:VCARD")
    )
      return
    let vcardContent = block.trim()
    if (!vcardContent.toUpperCase().startsWith("BEGIN:VCARD")) vcardContent = "BEGIN:VCARD\n" + vcardContent
    const endIdx = vcardContent.toUpperCase().lastIndexOf("END:VCARD")
    if (endIdx > -1) vcardContent = vcardContent.substring(0, endIdx + "END:VCARD".length)
    else return
    const lines = vcardContent
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l)
    const contact: Contact = {
      id: Date.now().toString() + index + Math.random().toString(36).substring(2, 9),
      name: "",
      phone: "",
      createdAt: now,
      modifiedAt: now,
      isModified: false,
    }
    let currentField = "",
      currentValue = ""
    lines.forEach((line) => {
      if (/^[A-Z-]+(?:;[^:]*)*:/i.test(line)) {
        if (currentField && currentValue) processField(contact, currentField, currentValue)
        const parts = line.split(":")
        currentField = parts[0]
        currentValue = parts.slice(1).join(":")
      } else if (line.startsWith(" ") && currentField) currentValue += line.substring(1)
      else if (
        !line.toUpperCase().startsWith("BEGIN:VCARD") &&
        !line.toUpperCase().startsWith("END:VCARD") &&
        !line.toUpperCase().startsWith("VERSION:")
      ) {
        if (currentValue) currentValue += "\n" + line
      }
    })
    if (currentField && currentValue) processField(contact, currentField, currentValue)
    if (contact.name || contact.phone) {
      if (contact.phone)
        contact.phone = contact.phone.startsWith("+")
          ? "+" + contact.phone.substring(1).replace(/[^\d]/g, "")
          : contact.phone.replace(/[^\d]/g, "")
      parsedContacts.push(contact)
    }
  })
  return parsedContacts
}

const processField = (contact: Contact, field: string, value: string) => {
  const upperField = field.toUpperCase()
  const decodedValue = decodeVCardText(value.trim())
  if (upperField.startsWith("FN") && !contact.name) contact.name = decodedValue
  else if (upperField.startsWith("N") && !contact.name) {
    const nameParts = value.split(";").map((p) => decodeVCardText(p.trim()))
    contact.name = [nameParts[1], nameParts[2], nameParts[0]].filter(Boolean).join(" ").trim()
  } else if (upperField.startsWith("TEL") && !contact.phone) contact.phone = decodedValue
  else if (upperField.startsWith("EMAIL") && !contact.email) contact.email = decodedValue
  else if (upperField.startsWith("ORG") && !contact.organization)
    contact.organization = decodeVCardText(value.split(";")[0].trim())
  else if (upperField.startsWith("NOTE") && !contact.note) contact.note = decodedValue
}

export const generateVCF = (contactsToExport: Contact[]): string => {
  return contactsToExport
    .map(
      (c) =>
        `BEGIN:VCARD\nVERSION:3.0\n${c.name ? `FN:${c.name}\n` : ""}${c.phone ? `TEL:${c.phone}\n` : ""}${c.email ? `EMAIL:${c.email}\n` : ""}${c.organization ? `ORG:${c.organization}\n` : ""}${c.note ? `NOTE:${c.note.replace(/\n/g, "\\n")}\n` : ""}END:VCARD\n`,
    )
    .join("")
}

export const calculateSimilarity = (str1: string, str2: string): number => {
  const longer = str1.length > str2.length ? str1 : str2
  const shorter = str1.length > str2.length ? str2 : str1

  if (longer.length === 0) return 1.0

  const editDistance = levenshteinDistance(longer, shorter)
  return (longer.length - editDistance) / longer.length
}

export const levenshteinDistance = (str1: string, str2: string): number => {
  const matrix = []

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i]
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
      }
    }
  }

  return matrix[str2.length][str1.length]
}
