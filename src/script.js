// Load config
const script = document.createElement('script');
script.src = 'config/config.js';
document.head.appendChild(script);

document.addEventListener('DOMContentLoaded', () => {
    // Wait for config to load
    setTimeout(() => {
        initializeApp();
    }, 100);
});

function initializeApp() {
    const generateBtn = document.getElementById('generateBtn');
    const buttonText = document.getElementById('button-text');
    const buttonIcon = document.getElementById('button-icon');
    const processPromptEl = document.getElementById('process_prompt');
    const numBoxesEl = document.getElementById('num_boxes');
    const structureEl = document.getElementById('structure');
    const nodeShapeEl = document.getElementById('node_shape');
    const editControlsEl = document.getElementById('edit-controls');
    const nodeColorEl = document.getElementById('node_color');
    const borderColorEl = document.getElementById('border_color');
    const lineColorEl = document.getElementById('line_color');
    const textColorEl = document.getElementById('text_color');
    const sizeSliderEl = document.getElementById('size_slider');
    const sizeValueEl = document.getElementById('size_value');
    const textSizeSliderEl = document.getElementById('text_size_slider');
    const textSizeValueEl = document.getElementById('text_size_value');
    const downloadBtnHeader = document.getElementById('downloadBtnHeader');
    const downloadModal = document.getElementById('downloadModal');
    const closeDownloadModalBtn = document.getElementById('closeDownloadModalBtn');
    const canvas = d3.select("#canvas");
    const canvasContainer = document.getElementById('canvas-container');
    const placeholder = document.getElementById('placeholder');
    const errorModal = document.getElementById('errorModal');
    const errorMessageEl = document.getElementById('errorMessage');
    const closeModalBtn = document.getElementById('closeModalBtn');

    let currentFlowchartData = null;

    const API_KEY = window.CONFIG?.GEMINI_API_KEY || "";
    const API_URL = `${window.CONFIG?.API_ENDPOINT}?key=${API_KEY}`;
    
    // Check if API key is configured
    if (!API_KEY || API_KEY === "YOUR_GEMINI_API_KEY_HERE") {
        showError("⚠️  Please configure your Gemini API key in config/config.js");
        generateBtn.disabled = true;
        return;
    }
    
    const shapeOptions = {
        'linear': ['Rectangle', 'Oval', 'Diamond', 'Parallelogram'],
        'circular': ['Circle', 'Hexagon', 'Triangle'],
        'spiral': ['Oval', 'Circle', 'Rounded Rectangle', 'Diamond'],
        'tree': ['Rectangle', 'Diamond', 'Circle', 'Triangle'],
        'grid': ['Rectangle', 'Hexagon', 'Rounded Rectangle'],
        'funnel': ['Rectangle', 'Trapezoid'],
        'special': ['Rectangle', 'Circle', 'Diamond']
    };

    const layoutToShapeCategory = {
        'linear-vertical': 'linear', 'linear-horizontal': 'linear', 's-shape': 'linear', 'ladder-staircase': 'linear',
        'cycle-loop': 'circular', 'circular-hub-spokes': 'circular',
        'spiral': 'spiral', 'infinity-loop': 'spiral', 'u-shaped': 'spiral', 'v-model': 'spiral',
        'top-down-tree': 'tree', 'decision-tree': 'tree', 'pyramid': 'tree',
        'matrix-grid': 'grid', 'swimlane': 'grid',
        'funnel': 'funnel',
        'fishbone': 'special'
    };

    function updateShapeSelector() {
        const selectedLayout = structureEl.value;
        const category = layoutToShapeCategory[selectedLayout] || 'linear';
        const options = shapeOptions[category];

        nodeShapeEl.innerHTML = '';
        options.forEach(shape => {
            const option = document.createElement('option');
            option.value = shape.toLowerCase().replace(/\s/g, '-');
            option.textContent = shape;
            nodeShapeEl.appendChild(option);
        });
    }

    function redrawWithCurrentData() {
        if (currentFlowchartData) {
            drawFlowchart(
                currentFlowchartData, 
                structureEl.value, 
                nodeShapeEl.value,
                parseFloat(sizeSliderEl.value),
                nodeColorEl.value,
                borderColorEl.value,
                lineColorEl.value,
                textColorEl.value,
                parseInt(textSizeSliderEl.value)
            );
        }
    }

    // Event Listeners
    structureEl.addEventListener('change', updateShapeSelector);
    generateBtn.addEventListener('click', handleGeneration);
    closeModalBtn.addEventListener('click', () => errorModal.classList.add('hidden'));
    sizeSliderEl.addEventListener('input', () => {
        sizeValueEl.textContent = `${Math.round(sizeSliderEl.value * 100)}%`;
        redrawWithCurrentData();
    });
    textSizeSliderEl.addEventListener('input', () => {
        textSizeValueEl.textContent = `${textSizeSliderEl.value}px`;
        redrawWithCurrentData();
    });
    nodeColorEl.addEventListener('input', () => {
         if (currentFlowchartData) canvas.selectAll(".node-shape").attr("fill", nodeColorEl.value);
    });
    borderColorEl.addEventListener('input', () => {
         if (currentFlowchartData) canvas.selectAll(".node-shape").attr("stroke", borderColorEl.value);
    });
    lineColorEl.addEventListener('input', () => {
        if (currentFlowchartData) {
            canvas.selectAll(".link").attr("stroke", lineColorEl.value);
            canvas.selectAll(".arrowhead-path").attr("fill", lineColorEl.value);
        }
    });
     textColorEl.addEventListener('input', () => {
        if (currentFlowchartData) {
            canvas.selectAll(".node text").attr("fill", textColorEl.value);
            canvas.selectAll(".foreign-object-div").style("color", textColorEl.value);
        }
    });
    downloadBtnHeader.addEventListener('click', () => downloadModal.classList.remove('hidden'));
    closeDownloadModalBtn.addEventListener('click', () => downloadModal.classList.add('hidden'));
    
    // Initialize
    updateShapeSelector();

    function setLoadingState(isLoading) {
        generateBtn.disabled = isLoading;
        if (isLoading) {
            buttonText.textContent = 'Generating...';
            buttonIcon.innerHTML = `<svg class="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>`;
            canvas.style('opacity', 0.5);
        } else {
            buttonText.textContent = 'Generate Flowchart';
            buttonIcon.innerHTML = `<svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>`;
            canvas.style('opacity', 1);
        }
    }
    
    function showError(message) {
        errorMessageEl.textContent = message || "An unknown error occurred. Please check the console for details.";
        errorModal.classList.remove('hidden');
    }

    async function handleGeneration() {
        const processPrompt = processPromptEl.value;
        const numBoxesValue = numBoxesEl.value;
        const numBoxes = numBoxesValue ? parseInt(numBoxesValue, 10) : null;
        
        if (!processPrompt.trim()) {
            showError("Please enter a process description.");
            return;
        }
        if (numBoxes !== null && (isNaN(numBoxes) || numBoxes < 2 || numBoxes > 20)) {
            showError("Please enter a number of steps between 2 and 20.");
            return;
        }

        setLoadingState(true);
        placeholder.style.display = 'none';
        
        try {
            const flowchartData = await getAIGeneratedFlowchart(processPrompt, numBoxes);
            if (flowchartData) {
                currentFlowchartData = flowchartData;
                redrawWithCurrentData();
                editControlsEl.classList.remove('hidden');
                canvas.style('opacity', 1);
            }
        } catch (error) {
            console.error("Error generating flowchart:", error);
            showError(error.message);
            currentFlowchartData = null;
            editControlsEl.classList.add('hidden');
            canvas.style('opacity', 0);
            placeholder.style.display = 'block';
        } finally {
            setLoadingState(false);
        }
    }

    async function getAIGeneratedFlowchart(processPrompt, numBoxes, retries = 3, delay = 1000) {
        let prompt;
        if (numBoxes) {
            prompt = `You are a process analysis expert. Your task is to break down a complex process into a specific number of clear, sequential steps. Process Description: "${processPrompt}" Number of Steps: ${numBoxes}. Provide the output as a single, valid JSON array of objects. Each object must have two keys: "id" (unique integer starting from 1) and "label" (concise, active-verb phrase, max 5-7 words). Do not include any text or explanation outside of the JSON array.`;
        } else {
            prompt = `You are a process analysis expert. Your task is to break down a complex process into the ideal number of clear, sequential steps. Process Description: "${processPrompt}". Determine the best number of steps automatically (usually between 4 and 10). Provide the output as a single, valid JSON array of objects. Each object must have two keys: "id" (unique integer starting from 1) and "label" (concise, active-verb phrase, max 5-7 words). Do not include any text or explanation outside of the JSON array.`;
        }

        const payload = {
            contents: [{
                role: "user",
                parts: [{ text: prompt }]
            }],
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: "ARRAY",
                    items: {
                        type: "OBJECT",
                        properties: {
                            "id": { "type": "NUMBER" },
                            "label": { "type": "STRING" }
                        },
                        required: ["id", "label"]
                    }
                }
            }
        };

        for (let i = 0; i < retries; i++) {
            try {
                const response = await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (!response.ok) {
                    throw new Error(`API request failed with status ${response.status}`);
                }

                const result = await response.json();
                if (result.candidates?.[0]?.content?.parts?.[0]) {
                    const jsonText = result.candidates[0].content.parts[0].text;
                    try {
                        return JSON.parse(jsonText);
                    } catch (parseError) {
                        console.error("Failed to parse JSON from AI:", jsonText, parseError);
                        throw new Error("AI returned data in an invalid format.");
                    }
                } else {
                    throw new Error("Invalid response structure from AI. The response might be blocked.");
                }
            } catch (error) {
                console.error(`Attempt ${i + 1} failed:`, error);
                if (i === retries - 1) throw error;
                await new Promise(res => setTimeout(res, delay * Math.pow(2, i)));
            }
        }
    }

    // D3.js Drawing Logic
    function drawFlowchart(data, structure, nodeShape, sizeMultiplier = 1, nodeColor = '#f1f5f9', borderColor = '#94a3b8', lineColor = '#6b7280', textColor = '#1e293b', textSize = 14) {
        canvas.selectAll("*").remove(); 
        const gridSize = 20;

        const width = canvasContainer.clientWidth;
        const height = canvasContainer.clientHeight;
        
        const nodeWidth = 160 * sizeMultiplier;
        const nodeHeight = 80 * sizeMultiplier;

        const nodes = data.map(d => {
            const pos = calculateNodePosition(d.id, data.length, structure, width, height, nodeWidth, nodeHeight);
            return { ...d, ...pos, width: nodeWidth, height: nodeHeight };
        });

        const links = [];
        for (let i = 0; i < nodes.length - 1; i++) {
            links.push({ source: nodes[i], target: nodes[i + 1] });
        }
        if (structure === 'cycle-loop' && nodes.length > 1) {
            links.push({ source: nodes[nodes.length - 1], target: nodes[0] });
        }

        const g = canvas.append("g");

        // Add grid pattern
        const defs = canvas.append('defs');
        defs.append('pattern')
            .attr('id', 'grid-pattern')
            .attr('width', gridSize)
            .attr('height', gridSize)
            .attr('patternUnits', 'userSpaceOnUse')
            .append('path')
            .attr('d', `M ${gridSize} 0 L 0 0 0 ${gridSize}`)
            .attr('fill', 'none')
            .attr('class', 'grid');
        
        canvas.insert('rect', ':first-child')
            .attr('width', '100%')
            .attr('height', '100%')
            .attr('fill', 'url(#grid-pattern)');

        defs.append("marker")
            .attr("id", "arrowhead")
            .attr("viewBox", "-0 -5 10 10")
            .attr("refX", 10)
            .attr("refY", 0)
            .attr("orient", "auto")
            .attr("markerWidth", 6)
            .attr("markerHeight", 6)
            .attr("xoverflow", "visible")
            .append("svg:path")
            .attr("d", "M 0,-5 L 10 ,0 L 0,5")
            .attr("class", "arrowhead-path")
            .attr("fill", lineColor);

        const link = g.selectAll(".link")
            .data(links)
            .join("path")
            .attr("class", "link")
            .attr("d", d => `M ${d.source.x + d.source.width / 2},${d.source.y + d.source.height / 2} L ${d.target.x + d.target.width / 2},${d.target.y + d.target.height / 2}`)
            .attr("stroke", lineColor)
            .attr("marker-end", "url(#arrowhead)");

        const node = g.selectAll(".node")
            .data(nodes)
            .join("g")
            .attr("class", "node")
            .attr("transform", d => `translate(${d.x},${d.y})`);

        node.each(function(d) {
            const group = d3.select(this);
            const w = d.width;
            const h = d.height;
            group.selectAll(".node-shape").remove();
            let shape;
            switch(nodeShape) {
                case 'oval': case 'circle': shape = group.append('ellipse').attr('cx', w / 2).attr('cy', h / 2).attr('rx', w / 2).attr('ry', h / 2); break;
                case 'diamond': shape = group.append('path').attr('d', `M ${w/2} 0 L ${w} ${h/2} L ${w/2} ${h} L 0 ${h/2} Z`); break;
                case 'parallelogram': shape = group.append('path').attr('d', `M ${w/4} 0 L ${w} 0 L ${w*3/4} ${h} L 0 ${h} Z`); break;
                case 'hexagon': shape = group.append('path').attr('d', `M ${w/4} 0 L ${w*3/4} 0 L ${w} ${h/2} L ${w*3/4} ${h} L ${w/4} ${h} L 0 ${h/2} Z`); break;
                case 'triangle': shape = group.append('path').attr('d', `M ${w/2} 0 L ${w} ${h} L 0 ${h} Z`); break;
                case 'trapezoid': shape = group.append('path').attr('d', `M ${w/4} 0 L ${w*3/4} 0 L ${w} ${h} L 0 ${h} Z`); break;
                case 'rounded-rectangle': case 'rectangle': default: shape = group.append('rect').attr('width', w).attr('height', h).attr('rx', nodeShape === 'rounded-rectangle' ? 12 * sizeMultiplier : 0).attr('ry', nodeShape === 'rounded-rectangle' ? 12 * sizeMultiplier : 0); break;
            }
            shape.attr("class", "node-shape").attr("fill", nodeColor).attr("stroke", borderColor);
        });

        node.append("text")
            .attr("fill", textColor)
            .attr("text-anchor", "middle")
            .attr("x", d => d.width / 2)
            .attr("y", d => d.height / 2)
            .attr("dy", "0.3em")
            .style("font-size", `${textSize}px`)
            .each(function(d) { wrapText(d3.select(this), d.label, d.width - 30, textSize); });
        
        // Add Drag and Drop with Snap-to-Grid
        const drag = d3.drag()
            .on("start", function(event, d) {
                d3.select(this).raise().select(".node-shape").attr("stroke", "black");
            })
            .on("drag", function(event, d) {
                d.x = Math.round(event.x / gridSize) * gridSize;
                d.y = Math.round(event.y / gridSize) * gridSize;
                d3.select(this).attr("transform", `translate(${d.x}, ${d.y})`);
                link.filter(l => l.source.id === d.id)
                    .attr("d", l => `M ${l.source.x + l.source.width / 2},${l.source.y + l.source.height / 2} L ${l.target.x + l.target.width / 2},${l.target.y + l.target.height / 2}`);
                link.filter(l => l.target.id === d.id)
                    .attr("d", l => `M ${l.source.x + l.source.width / 2},${l.source.y + l.source.height / 2} L ${l.target.x + l.target.width / 2},${l.target.y + l.target.height / 2}`);
            })
            .on("end", function(event, d) {
                d3.select(this).select(".node-shape").attr("stroke", borderColor);
            });

        node.call(drag);

        // Add Text Editing on Double Click
        node.on("dblclick", function(event, d) {
            event.stopPropagation();
            const group = d3.select(this);
            const textElement = group.select("text");
            textElement.style("display", "none");

            const foreignObject = group.append("foreignObject")
                .attr("x", 0)
                .attr("y", 0)
                .attr("width", d.width)
                .attr("height", d.height);

            const inputDiv = foreignObject.append("xhtml:div")
                .attr("contenteditable", true)
                .attr("class", "foreign-object-div")
                .style("color", textColor)
                .style("font-size", `${textSize}px`)
                .html(d.label)
                .on("blur", function() {
                    d.label = this.textContent;
                    textElement.style("display", null);
                    wrapText(textElement, d.label, d.width - 30, textSize);
                    foreignObject.remove();
                })
                .on("keydown", function(event) {
                    if (event.key === "Enter") {
                        event.preventDefault();
                        this.blur();
                    }
                });
            
            inputDiv.node().focus();
            const range = document.createRange();
            range.selectNodeContents(inputDiv.node());
            window.getSelection().removeAllRanges();
            window.getSelection().addRange(range);
        });

        const zoom = d3.zoom().scaleExtent([0.2, 3]).on("zoom", (event) => g.attr("transform", event.transform));
        canvas.call(zoom);

        const bounds = g.node().getBBox();
        const fullWidth = canvasContainer.clientWidth;
        const fullHeight = canvasContainer.clientHeight;
        const scale = Math.min(1, Math.min(fullWidth / (bounds.width + 80), fullHeight / (bounds.height + 80)));
        const midX = bounds.x + bounds.width / 2;
        const midY = bounds.y + bounds.height / 2;
        const dx = fullWidth / 2 - midX * scale;
        const dy = fullHeight / 2 - midY * scale;
        canvas.call(zoom.transform, d3.zoomIdentity.translate(dx, dy).scale(scale));
    }
    
    function calculateNodePosition(id, total, structure, width, height, nodeW, nodeH) {
        const basePaddingX = nodeW * 0.7;
        const basePaddingY = nodeH * 0.7;
        let x = 0, y = 0;
        const i = id - 1;

        switch (structure) {
            case 'linear-horizontal': x = i * (nodeW + basePaddingX); break;
            case 's-shape':
                let itemsPerRow = Math.max(1, Math.floor((width - nodeW) / (nodeW + basePaddingX)));
                const row = Math.floor(i / itemsPerRow);
                const col = i % itemsPerRow;
                x = col * (nodeW + basePaddingX);
                if (row % 2 !== 0) x = (itemsPerRow - 1 - col) * (nodeW + basePaddingX);
                y = row * (nodeH + basePaddingY);
                break;
            case 'top-down-tree':
            case 'decision-tree':
                const level = Math.floor(Math.log2(id));
                const posInLevel = id - Math.pow(2, level);
                const nodesInLevel = Math.pow(2, level);
                y = level * (nodeH + basePaddingY);
                x = (posInLevel - (nodesInLevel - 1) / 2) * (width / Math.max(1, nodesInLevel));
                break;
            case 'matrix-grid':
                const cols = Math.ceil(Math.sqrt(total));
                const gridRow = Math.floor(i / cols);
                const gridCol = i % cols;
                x = gridCol * (nodeW + basePaddingX);
                y = gridRow * (nodeH + basePaddingY);
                break;
            case 'cycle-loop':
                const radius = (Math.min(width, height) / 2 - Math.max(nodeW, nodeH));
                const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
                x = radius * Math.cos(angle);
                y = radius * Math.sin(angle);
                break;
            case 'spiral':
                const spiralFactor = (Math.min(width, height) / (total * 2.5));
                const spiralRadius = spiralFactor * i * 1.5;
                const spiralAngle = 0.8 * i;
                x = spiralRadius * Math.cos(spiralAngle);
                y = spiralRadius * Math.sin(spiralAngle);
                break;
            case 'circular-hub-spokes':
                if (i === 0) { x = 0; y = 0; } else {
                    const spokeRadius = (Math.min(width, height) / 2.5 - nodeW);
                    const spokeAngle = ((i - 1) / (total - 1)) * 2 * Math.PI;
                    x = spokeRadius * Math.cos(spokeAngle);
                    y = spokeRadius * Math.sin(spokeAngle);
                }
                break;
            case 'swimlane':
                const lanes = 2;
                const lane = i % lanes;
                x = Math.floor(i / lanes) * (nodeW + basePaddingX * 1.5);
                y = lane * (nodeH + basePaddingY);
                break;
            case 'v-model':
                const midPoint = Math.ceil(total / 2);
                const vSpacingX = (nodeW * 1.2);
                const vSpacingY = (nodeH * 1.2);
                if (i < midPoint) {
                    x = - (midPoint - 1 - i) * vSpacingX;
                    y = i * vSpacingY;
                } else {
                    x = (i - midPoint + 1) * vSpacingX;
                    y = (total - 1 - i) * vSpacingY;
                }
                break;
            case 'u-shaped':
                 const uMid = Math.ceil(total / 3);
                 const uSpacingX = (nodeW + basePaddingX);
                 const uSpacingY = (nodeH + basePaddingY);
                 if (i < uMid) {
                    x = -uSpacingX/2; y = i * uSpacingY;
                 } else if (i < total - uMid) {
                    x = -uSpacingX/2 + (i - uMid + 1) * uSpacingX; y = uMid * uSpacingY;
                 } else {
                    x = -uSpacingX/2 + (total - 2*uMid) * uSpacingX; y = (uMid - (i - (total - uMid))) * uSpacingY;
                 }
                 break;
            case 'infinity-loop':
                const t = (i / (total - 1)) * 2 * Math.PI;
                const scale = (Math.min(width / 2.5, height / 2.5) - nodeW);
                x = scale * Math.cos(t);
                y = scale * Math.sin(2 * t) / 2;
                break;
            case 'pyramid':
                let levelSize = 1, currentLevel = 0, nodesInPrevLevels = 0;
                while(nodesInPrevLevels + levelSize < id) { nodesInPrevLevels += levelSize; levelSize++; currentLevel++; }
                const posInPyrLevel = i - nodesInPrevLevels;
                y = currentLevel * (nodeH + basePaddingY/2);
                x = (posInPyrLevel - (levelSize - 1) / 2) * (nodeW + 80);
                break;
            case 'funnel':
                y = i * (nodeH + 60);
                x = (i * (nodeW / 2));
                break;
            case 'fishbone':
                 y = (i % 2 === 0 ? -1 : 1) * (nodeH + 40);
                 x = i * (nodeW + 20);
                 break;
            case 'ladder-staircase':
                x = i * (nodeW * 0.9);
                y = i * (nodeH * 0.9);
                break;
            case 'linear-vertical': default: y = i * (nodeH + basePaddingY); break;
        }
        return { x, y };
    }
    
    function wrapText(text, label, width, textSize) {
        text.each(function() {
            let text = d3.select(this), words = label.split(/\s+/).reverse(), word, line = [], lineNumber = 0, lineHeight = 1.2, y = text.attr("y"), dy = parseFloat(text.attr("dy")), tspan = text.text(null).append("tspan").attr("x", text.attr("x")).attr("y", y).attr("dy", dy + "em");
            while (word = words.pop()) { line.push(word); tspan.text(line.join(" ")); if (tspan.node().getComputedTextLength() > width) { line.pop(); tspan.text(line.join(" ")); line = [word]; tspan = text.append("tspan").attr("x", text.attr("x")).attr("y", y).attr("dy", ++lineNumber * lineHeight + dy + "em").text(word); } }
            const numLines = text.selectAll("tspan").size();
            text.selectAll("tspan").attr("dy", function(d, i) { return (i - (numLines - 1) / 2) * lineHeight + dy + "em"; });
        });
    }
// Add this code to the end of your src/script.js file, just before the closing brace of initializeApp()

// Download functionality
document.getElementById('downloadPNG').addEventListener('click', () => downloadFlowchart('png'));
document.getElementById('downloadJPEG').addEventListener('click', () => downloadFlowchart('jpeg'));
document.getElementById('downloadSVG').addEventListener('click', () => downloadFlowchart('svg'));
document.getElementById('downloadJSON').addEventListener('click', () => downloadFlowchart('json'));

function downloadFlowchart(format) {
    if (!currentFlowchartData) {
        showError("No flowchart to download. Please generate a flowchart first.");
        return;
    }

    downloadModal.classList.add('hidden');

    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-');
    const filename = `flowchart_${timestamp}`;

    switch (format) {
        case 'png':
        case 'jpeg':
            downloadAsImage(format, filename);
            break;
        case 'svg':
            downloadAsSVG(filename);
            break;
        case 'json':
            downloadAsJSON(filename);
            break;
        default:
            showError("Unsupported download format.");
    }
}

function downloadAsImage(format, filename) {
    try {
        // Get the SVG element
        const svgElement = document.getElementById('canvas');
        const svgData = new XMLSerializer().serializeToString(svgElement);
        
        // Create a canvas element
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Set canvas size based on SVG viewBox or default size
        const svgRect = svgElement.getBoundingClientRect();
        canvas.width = svgRect.width || 800;
        canvas.height = svgRect.height || 600;
        
        // Set background color for JPEG (transparent for PNG)
        if (format === 'jpeg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        // Create an image from SVG data
        const img = new Image();
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        
        img.onload = function() {
            ctx.drawImage(img, 0, 0);
            
            // Convert canvas to blob and download
            canvas.toBlob(function(blob) {
                const downloadUrl = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = downloadUrl;
                a.download = `${filename}.${format}`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(downloadUrl);
                URL.revokeObjectURL(url);
            }, `image/${format}`, format === 'jpeg' ? 0.9 : undefined);
        };
        
        img.onerror = function() {
            showError(`Failed to convert SVG to ${format.toUpperCase()}`);
            URL.revokeObjectURL(url);
        };
        
        img.src = url;
        
    } catch (error) {
        console.error('Download error:', error);
        showError(`Failed to download as ${format.toUpperCase()}: ${error.message}`);
    }
}

function downloadAsSVG(filename) {
    try {
        const svgElement = document.getElementById('canvas');
        
        // Clone the SVG to avoid modifying the original
        const clonedSvg = svgElement.cloneNode(true);
        
        // Add XML declaration and set proper attributes
        clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        clonedSvg.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
        
        // Get SVG dimensions
        const rect = svgElement.getBoundingClientRect();
        clonedSvg.setAttribute('width', rect.width);
        clonedSvg.setAttribute('height', rect.height);
        clonedSvg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
        
        // Add embedded styles
        const style = document.createElement('style');
        style.textContent = `
            .node { cursor: move; }
            .node path, .node rect, .node ellipse { stroke-width: 2; }
            .node text { font-weight: 500; pointer-events: none; font-family: 'Inter', sans-serif; }
            .link { stroke-width: 2; fill: none; }
            .grid { stroke: #e2e8f0; stroke-width: 0.5px; }
        `;
        clonedSvg.insertBefore(style, clonedSvg.firstChild);
        
        // Serialize the SVG
        const svgData = new XMLSerializer().serializeToString(clonedSvg);
        const svgBlob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + svgData], 
                                { type: 'image/svg+xml;charset=utf-8' });
        
        // Download
        const url = URL.createObjectURL(svgBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.svg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
    } catch (error) {
        console.error('SVG download error:', error);
        showError(`Failed to download SVG: ${error.message}`);
    }
}

function downloadAsJSON(filename) {
    try {
        // Get current settings
        const exportData = {
            metadata: {
                title: "AI Generated Flowchart",
                created: new Date().toISOString(),
                generator: "AI Flowchart Generator",
                version: "1.0"
            },
            settings: {
                structure: structureEl.value,
                nodeShape: nodeShapeEl.value,
                nodeColor: nodeColorEl.value,
                borderColor: borderColorEl.value,
                lineColor: lineColorEl.value,
                textColor: textColorEl.value,
                sizeMultiplier: parseFloat(sizeSliderEl.value),
                textSize: parseInt(textSizeSliderEl.value)
            },
            data: currentFlowchartData,
            processDescription: processPromptEl.value,
            nodeCount: currentFlowchartData.length
        };
        
        const jsonString = JSON.stringify(exportData, null, 2);
        const jsonBlob = new Blob([jsonString], { type: 'application/json' });
        
        const url = URL.createObjectURL(jsonBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
    } catch (error) {
        console.error('JSON download error:', error);
        showError(`Failed to download JSON: ${error.message}`);
    }
}

// Optional: Add import functionality for JSON files
function addImportFunctionality() {
    // Create file input element
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json';
    fileInput.style.display = 'none';
    document.body.appendChild(fileInput);
    
    // Add import button (you can add this to your HTML if needed)
    const importBtn = document.createElement('button');
    importBtn.textContent = 'Import JSON';
    importBtn.className = 'font-semibold py-2 px-4 neumorphic-button ml-2';
    importBtn.onclick = () => fileInput.click();
    
    // You can append this button to your header if desired
    // document.querySelector('header').appendChild(importBtn);
    
    fileInput.addEventListener('change', function(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const importedData = JSON.parse(e.target.result);
                
                if (importedData.data && importedData.settings) {
                    // Restore data
                    currentFlowchartData = importedData.data;
                    
                    // Restore settings
                    const settings = importedData.settings;
                    structureEl.value = settings.structure || 'linear-vertical';
                    nodeColorEl.value = settings.nodeColor || '#eef2f9';
                    borderColorEl.value = settings.borderColor || '#d1d9e6';
                    lineColorEl.value = settings.lineColor || '#6b7280';
                    textColorEl.value = settings.textColor || '#1e293b';
                    sizeSliderEl.value = settings.sizeMultiplier || 1;
                    textSizeSliderEl.value = settings.textSize || 14;
                    
                    if (importedData.processDescription) {
                        processPromptEl.value = importedData.processDescription;
                    }
                    
                    // Update UI
                    sizeValueEl.textContent = `${Math.round(sizeSliderEl.value * 100)}%`;
                    textSizeValueEl.textContent = `${textSizeSliderEl.value}px`;
                    updateShapeSelector();
                    
                    // Redraw
                    redrawWithCurrentData();
                    editControlsEl.classList.remove('hidden');
                    canvas.style('opacity', 1);
                    placeholder.style.display = 'none';
                    
                    showError("Flowchart imported successfully!", false); // You might want to create a success message function
                } else {
                    showError("Invalid JSON file format.");
                }
            } catch (error) {
                showError(`Failed to import JSON: ${error.message}`);
            }
        };
        reader.readAsText(file);
        fileInput.value = ''; // Reset input
    });
}            
}
