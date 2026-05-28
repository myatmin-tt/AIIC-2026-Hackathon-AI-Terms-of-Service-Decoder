import { GoogleGenerativeAI } from "https://esm.run/@google/generative-ai";
import { API_KEY } from "../../config.js";

const genAI = new GoogleGenerativeAI(API_KEY);

const inputArea = document.getElementById('tosInput');
const statsText = document.getElementById('stats');
const resultsDiv = document.getElementById('results');
const loader = document.getElementById('loadingIndicator');
const btn = document.getElementById('decodeBtn');
const heatmapDiv = document.getElementById('heatmap');
const downloadBtn = document.getElementById('downloadBtn');

window.addEventListener('DOMContentLoaded', () => {
    const savedInput = localStorage.getItem('tos_input');
    const savedResults = localStorage.getItem('tos_results');
    const savedHeatmap = localStorage.getItem('tos_heatmap_raw');

    if (savedInput) {
        inputArea.value = savedInput;
        updateMetrics(savedInput);
    }
    if (savedHeatmap) {
        renderHeatmap(savedHeatmap);
        heatmapDiv.style.display = 'grid';
    }
    if (savedResults) {
        resultsDiv.innerHTML = savedResults;
        resultsDiv.style.opacity = "1";
        downloadBtn.style.display = 'inline-block';
    }
});

function updateMetrics(text) {
    const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
    const minutes = Math.ceil(words / 200);
    statsText.innerText = `Words: ${words} | Estimated human reading time: ~${minutes} min`;
}

inputArea.addEventListener('input', (e) => {
    updateMetrics(e.target.value);
});

async function startAnalysis() {
    const text = inputArea.value;
    const profile = document.getElementById('auditProfile').value;

    if (!text || text.length < 50) return alert("Please paste a longer text to analyze!");

    localStorage.setItem('tos_input', text);

    const profileContexts = {
        general: "Focus on consumer rights, hidden fees, and account termination.",
        gdpr: "Focus strictly on data processing, user consent, and right to be forgotten.",
        enterprise: "Focus on indemnification, liability caps, and intellectual property."
    };

    btn.disabled = true;
    loader.style.display = 'flex';
    heatmapDiv.style.display = 'none';
    resultsDiv.style.opacity = "0.5";

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
        ACT AS: A Senior Legal Tech Auditor. 
        AUDIT PROFILE: ${profileContexts[profile]}
        TASK: Analyze the text and provide a full Audit Report plus data for a Risk Heatmap.
        
        OUTPUT FORMAT (STRICT):
        [HEATMAP_DATA]
        RED: (Critical risk 1)
        YELLOW: (Warning 1)
        GREEN: (Protection 1)
        [/HEATMAP_DATA]

        [REPORT]
        ### Trust Score: (Score/10)
        ### Summary
        - (Point 1)
        ### Detailed Analysis
        (Full report text...)
        [/REPORT]

        DOCUMENT TEXT:
        ${text}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const fullOutput = response.text();

        // 1. Handle Heatmap
        const heatmapMatch = fullOutput.match(/\[HEATMAP_DATA\]([\s\S]*?)\[\/HEATMAP_DATA\]/);
        if (heatmapMatch) {
            const rawHeatmap = heatmapMatch[1];
            renderHeatmap(rawHeatmap);
            heatmapDiv.style.display = 'grid';
            localStorage.setItem('tos_heatmap_raw', rawHeatmap);
        }

        // 2. Handle Report
        const reportMatch = fullOutput.match(/\[REPORT\]([\s\S]*?)\[\/REPORT\]/);
        let finalReport = reportMatch ? reportMatch[1].trim() : fullOutput;
        finalReport = finalReport.replace(/\[HEATMAP_DATA\][\s\S]*?\[\/HEATMAP_DATA\]/g, "");

        // 3. Apply Formatting
        let formattedReport = finalReport
            .replace(/Trust Score:\s*(\d+)\/10/gi, '<div class="score-container">Trust Score: <span class="score-badge">$1/10</span></div>')
            .replace(/###\s*(.*?)(?:\n|<br>)/g, '<h3 class="report-header">$1</h3>')
            .replace(/\n\s*\*\*(.*?)\*\*/g, '<br><br><strong class="section-title">$1</strong>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/^\s*-\s*(.*)/gm, '<li class="report-item">$1</li>')
            .replace(/\n/g, '<br>');

        if (formattedReport.includes('class="report-item"')) {
            formattedReport = formattedReport.replace(/(<li class="report-item">.*<\/li>)/s, '<ul class="report-list">$1</ul>');
        }

        const finalHtml = `<div class="audit-card">${formattedReport}</div>`;
        resultsDiv.innerHTML = finalHtml;
        resultsDiv.style.opacity = "1";
        downloadBtn.style.display = 'inline-block';

        localStorage.setItem('tos_results', finalHtml);

    } catch (error) {
        console.error("API Error:", error);
        resultsDiv.innerHTML = `<b>Error:</b> ${error.message}.`;
    } finally {
        btn.disabled = false;
        loader.style.display = 'none';
    }
}

function renderHeatmap(data) {
    const redList = document.getElementById('redList');
    const yellowList = document.getElementById('yellowList');
    const greenList = document.getElementById('greenList');

    redList.innerHTML = ""; yellowList.innerHTML = ""; greenList.innerHTML = "";

    data.split('\n').forEach(line => {
        let cleanLine = line.trim();
        if (!cleanLine) return;

        let formattedLine = cleanLine
            .replace(/RED:|YELLOW:|GREEN:/g, '')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .trim();

        const li = `<li class="heatmap-item">${formattedLine}</li>`;

        if (cleanLine.startsWith('RED:')) redList.innerHTML += li;
        if (cleanLine.startsWith('YELLOW:')) yellowList.innerHTML += li;
        if (cleanLine.startsWith('GREEN:')) greenList.innerHTML += li;
    });
}

window.clearAll = function () {
    if (confirm("Are you sure you want to clear all data? This cannot be undone.")) {
        localStorage.clear();
        inputArea.value = "";
        resultsDiv.innerHTML = '<p style="color: #9ca3af;">Results will appear here after analysis...</p>';
        heatmapDiv.style.display = 'none';
        downloadBtn.style.display = 'none';
        statsText.innerText = `Words: 0 | Human Read Time: 0m`;
    }
};

window.startAnalysis = startAnalysis;
