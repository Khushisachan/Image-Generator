import { useState } from "react";

function App() {
  // TEXT → IMAGE
  const [text, setText] = useState("");
  const [enhanced, setEnhanced] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  // IMAGE → TEXT
  const [imageFile, setImageFile] = useState(null);
  const [imageText, setImageText] = useState("");

  // Enhance text
  const enhanceText = async () => {
    const res = await fetch("http://localhost:5000/enhance-text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: text })
    });
    const data = await res.json();
    setEnhanced(data.enhanced);
  };

  // Generate image
  const generateImage = async () => {
    const res = await fetch("http://localhost:5000/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: enhanced })
    });
    const data = await res.json();
    setImageUrl(data.image);
  };

  // Image → Text
  const analyzeImage = async () => {
    const formData = new FormData();
    formData.append("image", imageFile);

    const res = await fetch("http://localhost:5000/image-to-text", {
      method: "POST",
      body: formData
    });

    const data = await res.json();
    setImageText(data.description);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>TEXT → IMAGE</h2>

      <textarea
        placeholder="Enter prompt"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <br /><br />

      <button onClick={enhanceText}>Enhance Text</button>
      <p><b>Enhanced:</b> {enhanced}</p>

      <button onClick={generateImage}>Generate Image</button>
      <br /><br />

      {imageUrl && <img src={imageUrl} alt="generated" width="300" />}

      <hr />

      <h2>IMAGE → TEXT</h2>

      <input type="file" onChange={(e) => setImageFile(e.target.files[0])} />
      <br /><br />

      <button onClick={analyzeImage}>Analyze Image</button>

      <p><b>Description:</b> {imageText}</p>
    </div>
  );
}

export default App;
