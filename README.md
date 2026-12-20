# Scrutiny (PWA)
केस डायरी तपासणी व पत्र निर्मिती ॲपचा क्लायंट. डेटा व पासवर्ड येथे नाहीत; ते मालकाच्या Google Apps Script मध्ये राहतात.
`config.js` मध्ये Apps Script ची /exec लिंक टाकून वापरा.

## सर्व्हर कोड (बॅकअप)
`server/` मध्ये Google Apps Script प्रोजेक्ट "Scrutani" चा कोड (v5.0): `Code.gs`, `Index.html`, `appsscript.json`.
- सुरक्षा: पहिल्या वेळच्या (default) पासवर्डच्या जागी `CHANGE_ME` लिहिले आहे (`ensureUsersSheet_` व `isDefaultPw_` मध्ये, एकूण 3 ओळी). नवीन प्रोजेक्टमध्ये वापरताना तिथे स्वतःचा तात्पुरता पासवर्ड लिहा.
- Claude / Gemini API keys, Sheet ID कोडमध्ये नाहीत; ते Apps Script च्या Properties मध्ये राहतात.
