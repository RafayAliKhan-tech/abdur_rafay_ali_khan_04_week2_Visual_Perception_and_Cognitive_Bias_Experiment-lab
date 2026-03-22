const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const nextBtn = document.getElementById('nextBtn');
const exportBtn = document.getElementById('exportBtn');
const instructions = document.getElementById('instructions');
const experiment = document.getElementById('experiment');
const taskArea = document.getElementById('taskArea');
const options = document.getElementById('options');
const resultsDiv = document.getElementById('results');
const scoreText = document.getElementById('score');
const reactionChart = document.getElementById('reactionChart').getContext('2d');

let currentTask = 0;
let score = 0;
let startTime;
let userData = [];
let chartInstance = null; 

const tasks = [
    {type: "illusion", question: "Which line appears longer?", img: "images/illusion1.png.png", options:["Left","Right"], answer:"Left"},
    {type: "stroop", question: "What color is the word?", word:"RED", color:"blue", options:["Red","Blue","Green","Yellow"], answer:"Blue"},
    {type: "pattern", question: "How many triangles are in the image?", img:"images/pattern1.png.png", options:["3","4","5","6"], answer:"5"},
    {type: "illusion", question: "Which circle is bigger?", img:"images/illusion2.png.png", options:["Top","Bottom"], answer:"Bottom"},
    {type: "stroop", question: "What color is the word?", word:"GREEN", color:"red", options:["Red","Green","Blue","Yellow"], answer:"Red"},
    {type: "pattern", question: "How many squares are in the image?", img:"images/pattern2.png.png", options:["2","3","4","5"], answer:"4"},
    {type: "bias", question: "Which option seems correct?", options:["Option A","Option B","Option C"], answer:"Option B"}
];

// Start experiment
startBtn.onclick = () => {
    instructions.classList.add('hidden');
    experiment.classList.remove('hidden');
    resultsDiv.classList.add('hidden');
    currentTask = 0;
    score = 0;
    userData = [];
    showTask();
};

function showTask() {
    options.innerHTML = '';
    nextBtn.classList.add('hidden');
    const task = tasks[currentTask];
    taskArea.innerHTML = '';

    // Create question text
    const qText = document.createElement('p');
    qText.textContent = task.question;
    taskArea.appendChild(qText);

    if(task.type === 'illusion' || task.type === 'pattern'){
        const img = document.createElement('img');
        img.src = task.img;
        img.alt = "Task Image";
        // Error handling agar image phir bhi na mile
        img.onerror = () => { qText.textContent = "Error: Image not found at " + task.img; };
        taskArea.appendChild(img);
    } else if(task.type === 'stroop'){
        const wordEl = document.createElement('h1');
        wordEl.textContent = task.word;
        wordEl.style.color = task.color;
        taskArea.appendChild(wordEl);
    }

    task.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.textContent = opt;
        btn.onclick = () => selectAnswer(opt, btn);
        options.appendChild(btn);
    });

    startTime = Date.now();
}

function selectAnswer(selected, clickedBtn){
    const task = tasks[currentTask];
    const reactionTime = ((Date.now() - startTime)/1000).toFixed(2);

    // Disable all buttons after selection
    const allBtns = options.querySelectorAll('button');
    allBtns.forEach(b => b.disabled = true);
    clickedBtn.style.backgroundColor = "#28a745"; // Success color highlight

    if(selected === task.answer) score++;

    userData.push({
        task: currentTask+1,
        type: task.type,
        selected: selected,
        correct: task.answer,
        reactionTime: reactionTime
    });

    nextBtn.classList.remove('hidden');
}

nextBtn.onclick = () => {
    currentTask++;
    if(currentTask < tasks.length){
        showTask();
    } else {
        showResults();
    }
}

function showResults(){
    experiment.classList.add('hidden');
    resultsDiv.classList.remove('hidden');
    scoreText.textContent = `You answered ${score} out of ${tasks.length} tasks correctly.`;

    const labels = userData.map(d => `Task ${d.task}`);
    const times = userData.map(d => parseFloat(d.reactionTime));

    if(chartInstance) chartInstance.destroy(); // Purana chart clean karein

    chartInstance = new Chart(reactionChart, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Reaction Time (seconds)',
                data: times,
                backgroundColor: 'rgba(0,123,255,0.7)',
                borderColor: 'rgba(0,123,255,1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: { y: { beginAtZero: true } }
        }
    });
}

exportBtn.onclick = () => {
    let csvContent = "Task,Type,Selected,Correct,ReactionTime\n";
    userData.forEach(row => {
        csvContent += `${row.task},${row.type},${row.selected},${row.correct},${row.reactionTime}\n`;
    });
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "HCI_Experiment_Data.csv";
    link.click();
};

restartBtn.onclick = () => {
    resultsDiv.classList.add('hidden');
    instructions.classList.remove('hidden');
};