# 🚀 AI Flowchart Generator

A powerful web application that uses Google's Gemini AI to automatically generate interactive flowcharts from process descriptions.

## ✨ Features

- 🤖 **AI-Powered Generation**: Uses Gemini AI to break down complex processes into clear steps
- 🎨 **15+ Layout Options**: Linear, circular, tree, grid, spiral, and creative layouts
- 🎯 **Interactive Editing**: Drag & drop nodes, edit text inline, customize colors and sizes
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices
- 💾 **Export Options**: Download as PNG, JPEG, SVG, or JSON
- 🎭 **Multiple Node Shapes**: Rectangle, circle, diamond, hexagon, and more
- ⚡ **Real-time Customization**: Live preview of all changes

## 🚀 Quick Start

### 1. Clone and Setup
```bash
git clone <your-repo-url>
cd ai-flowchart-generator
chmod +x setup.sh
./setup.sh
```

### 2. Get Gemini API Key
1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Copy the API key

### 3. Configure API Key
Open `config/config.js` and replace `YOUR_GEMINI_API_KEY_HERE` with your actual API key:
```javascript
GEMINI_API_KEY: "your_actual_api_key_here"
```

### 4. Run the Application
```bash
# Option 1: Using Python (if installed)
python -m http.server 8000

# Option 2: Using Node.js (if installed)
npx serve .

# Option 3: Using PHP (if installed)
php -S localhost:8000
```

Then open: http://localhost:8000

## 📁 Project Structure

```
ai-flowchart-generator/
├── index.html              # Main application file
├── src/
│   ├── styles.css          # Neumorphic UI styles
│   └── script.js           # Application logic
├── config/
│   └── config.js           # API configuration
├── setup.sh                # Project setup script
└── README.md               # Documentation
```

## 🎮 How to Use

1. **Enter Process Description**: Describe any process (e.g., "Making coffee", "Software deployment")
2. **Choose Layout**: Select from 15+ different flowchart layouts
3. **Set Number of Steps** (optional): Let AI decide or specify exact number
4. **Generate**: Click "Generate Flowchart" and watch AI create your diagram
5. **Customize**: Adjust colors, sizes, shapes, and positions
6. **Export**: Download in your preferred format

## 🛠️ Troubleshooting

### API Key Issues
- Make sure you've replaced `YOUR_GEMINI_API_KEY_HERE` in `config/config.js`
- Verify your API key is valid at [Google AI Studio](https://aistudio.google.com/)
- Check browser console for detailed error messages

### CORS Issues
- Always use a local server (python, node, php) - don't open HTML directly in browser
- Some browsers block local file access for security

### Generation Fails
- Check your internet connection
- Ensure API key has proper permissions
- Try simpler process descriptions first

## 🎨 Layout Types

- **Basic**: Linear (Vertical/Horizontal), S-Shaped
- **Circular**: Cycle/Loop, Hub & Spokes, Spiral
- **Hierarchical**: Tree, Decision Tree, Pyramid  
- **Grid**: Matrix, Swimlane
- **Creative**: Infinity Loop, Funnel, Fishbone, V-Model, U-Shaped

## 💡 Tips

- Use clear, specific process descriptions for better results
- Try different layouts to find the best visual representation
- Double-click nodes to edit text inline
- Drag nodes to reposition them (snaps to grid)
- Use the customization panel to match your brand colors

## 🔧 Development

### Adding New Layouts
1. Add layout option to `structureEl` select in HTML
2. Implement positioning logic in `calculateNodePosition()` function
3. Update `layoutToShapeCategory` mapping if needed

### Customizing Styles
- Modify `src/styles.css` for visual changes
- Neumorphic design system with CSS variables
- Tailwind CSS for utility classes

## 📄 License

MIT License - Feel free to use and modify for your projects!

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

Made with ❤️ using Gemini AI, D3.js, and modern web technologies
