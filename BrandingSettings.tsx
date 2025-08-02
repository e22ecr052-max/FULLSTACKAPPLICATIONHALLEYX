import React, { useState } from 'react';

const fontOptions = [
  'Roboto', 'Arial', 'Helvetica', 'Georgia', 'Times New Roman', 'Courier New', 'Verdana'
];

const BrandingSettings: React.FC = () => {
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [primaryColor, setPrimaryColor] = useState('#FF5733');
  const [secondaryColor, setSecondaryColor] = useState('#00AACC');
  const [fontFamily, setFontFamily] = useState('Roboto');
  const [customHtml, setCustomHtml] = useState('');

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setLogo(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setLogoPreview(null);
    }
  };

  const handleSave = async () => {
    // TODO: Send settings to backend
    alert('Settings saved!');
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-lg shadow p-8 mt-10">
      <h2 className="text-xl font-bold mb-6 text-center">Customer Portal Branding Settings</h2>
      <div className="mb-6">
        <label className="block font-semibold mb-2">Logo Upload:</label>
        <input type="file" accept="image/*" onChange={handleLogoChange} />
        {logoPreview && (
          <img src={logoPreview} alt="Logo Preview" className="mt-4 h-16 object-contain" />
        )}
      </div>
      <div className="mb-6 flex gap-6">
        <div>
          <label className="block font-semibold mb-2">Primary Color:</label>
          <input
            type="color"
            value={primaryColor}
            onChange={e => setPrimaryColor(e.target.value)}
            className="w-10 h-10 p-0 border-none"
          />
          <span className="ml-2">{primaryColor}</span>
        </div>
        <div>
          <label className="block font-semibold mb-2">Secondary Color:</label>
          <input
            type="color"
            value={secondaryColor}
            onChange={e => setSecondaryColor(e.target.value)}
            className="w-10 h-10 p-0 border-none"
          />
          <span className="ml-2">{secondaryColor}</span>
        </div>
      </div>
      <div className="mb-6">
        <label className="block font-semibold mb-2">Font Family:</label>
        <select
          value={fontFamily}
          onChange={e => setFontFamily(e.target.value)}
          className="w-full border rounded px-3 py-2"
        >
          {fontOptions.map(font => (
            <option key={font} value={font}>{font}</option>
          ))}
        </select>
      </div>
      <div className="mb-6">
        <label className="block font-semibold mb-2">Custom HTML Block for dashboard:</label>
        <textarea
          value={customHtml}
          onChange={e => setCustomHtml(e.target.value)}
          rows={5}
          className="w-full border rounded px-3 py-2"
          placeholder="Enter custom HTML or text..."
        />
      </div>
      <button
        onClick={handleSave}
        className="w-full bg-primary-600 text-white py-2 rounded font-semibold"
      >
        Save Settings
      </button>
    </div>
  );
};

export default BrandingSettings;