const upload = document.getElementById("upload");

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const createColumnsButton = document.getElementById("createColumns");
const downloadButton = document.getElementById("downloadImage");
const downloadPdfButton = document.getElementById("downloadPdf");
const screenAdjust = document.getElementById("screenAdjust");
const screenOrder = document.getElementById("screenOrder");
const screenResult = document.getElementById("screenResult");

const backToAdjust = document.getElementById("backToAdjust");
const showResult = document.getElementById("showResult");
const backToOrder = document.getElementById("backToOrder");

const resultPreview = document.getElementById("resultPreview");
const columnsContainer = document.getElementById("columnsContainer");

function showScreen(screenName) {

    screenAdjust.style.display = "none";
    screenOrder.style.display = "none";
    screenResult.style.display = "none";

    if (screenName === "adjust") {
        screenAdjust.style.display = "block";
    }

    if (screenName === "order") {
        screenOrder.style.display = "block";
    }

    if (screenName === "result") {
        screenResult.style.display = "block";
    }
}

let loadedImage = null;

let cuts = [];
let tableTop = 0;
let tableBottom = 0;
let selectedCutIndex = null;
let selectedHorizontal = null;
let draggedCard = null;

upload.addEventListener("change", (event) => {

    const file = event.target.files[0];

    if (!file) return;

    const img = new Image();

    img.onload = () => {

        loadedImage = img;

        canvas.width = img.width;
        canvas.height = img.height;
        tableTop = canvas.height * 0.18;
        tableBottom = canvas.height * 0.86;

        createInitialCuts();
        drawImageWithCuts();

    };

    img.src = URL.createObjectURL(file);

});

function createInitialCuts() {

    cuts = [
        0.205,
        0.275,
        0.345,
        0.415,
        0.485,
        0.555,
        0.625,
        0.695,
        0.765,
        0.835,
        0.89
    ].map(value => value * canvas.width);

}

function drawImageWithCuts() {

    if (!loadedImage) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(loadedImage, 0, 0);

    // Líneas verticales rojas
    ctx.strokeStyle = "red";
    ctx.lineWidth = 4;

    cuts.forEach((x) => {

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, 20, 12, 0, Math.PI * 2);
        ctx.fillStyle = "red";
        ctx.fill();

    });

    // Líneas horizontales verdes
    ctx.strokeStyle = "lime";
    ctx.lineWidth = 4;

    // Línea superior
    ctx.beginPath();
    ctx.moveTo(0, tableTop);
    ctx.lineTo(canvas.width, tableTop);
    ctx.stroke();

    // Tirador superior
    ctx.beginPath();
    ctx.arc(30, tableTop, 14, 0, Math.PI * 2);
    ctx.fillStyle = "lime";
    ctx.fill();

    // Línea inferior
    ctx.beginPath();
    ctx.moveTo(0, tableBottom);
    ctx.lineTo(canvas.width, tableBottom);
    ctx.stroke();

    // Tirador inferior
    ctx.beginPath();
    ctx.arc(30, tableBottom, 14, 0, Math.PI * 2);
    ctx.fillStyle = "lime";
    ctx.fill();
}
canvas.addEventListener("mousedown", (event) => {
    const mouseX = getMouseX(event);
    const mouseY = getMouseY(event);

    selectedCutIndex = null;
    selectedHorizontal = null;

    cuts.forEach((cutX, index) => {
        if (Math.abs(mouseX - cutX) < 30) {
            selectedCutIndex = index;
        }
    });

    if (Math.abs(mouseY - tableTop) < 30) {
        selectedHorizontal = "top";
    }

    if (Math.abs(mouseY - tableBottom) < 30) {
        selectedHorizontal = "bottom";
    }
});

canvas.addEventListener("mousemove", (event) => {
    const mouseX = getMouseX(event);
    const mouseY = getMouseY(event);

    if (selectedCutIndex !== null) {
        cuts[selectedCutIndex] = mouseX;
        drawImageWithCuts();
    }

    if (selectedHorizontal === "top") {
        tableTop = mouseY;
        drawImageWithCuts();
    }

    if (selectedHorizontal === "bottom") {
        tableBottom = mouseY;
        drawImageWithCuts();
    }
});

canvas.addEventListener("mouseup", () => {
    selectedCutIndex = null;
    selectedHorizontal = null;
});

canvas.addEventListener("mouseleave", () => {
    selectedCutIndex = null;
    selectedHorizontal = null;
});

function getMouseX(event) {
    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;

    return (event.clientX - rect.left) * scaleX;
}
function getMouseY(event) {
    const rect = canvas.getBoundingClientRect();

    const scaleY = canvas.height / rect.height;

    return (event.clientY - rect.top) * scaleY;
}

canvas.addEventListener("touchstart", (event) => {

    const touchX = getTouchX(event);
    const touchY = getTouchY(event);

    selectedCutIndex = null;
    selectedHorizontal = null;

    cuts.forEach((cutX, index) => {
        if (Math.abs(touchX - cutX) < 30) {
            selectedCutIndex = index;
        }
    });

    if (Math.abs(touchY - tableTop) < 35) {
        selectedHorizontal = "top";
    }

    if (Math.abs(touchY - tableBottom) < 35) {
        selectedHorizontal = "bottom";
    }

});

canvas.addEventListener("touchmove", (event) => {

    event.preventDefault();

    const touchX = getTouchX(event);
    const touchY = getTouchY(event);

    if (selectedCutIndex !== null) {
        cuts[selectedCutIndex] = touchX;
        drawImageWithCuts();
    }

    if (selectedHorizontal === "top") {
        tableTop = touchY;
        drawImageWithCuts();
    }

    if (selectedHorizontal === "bottom") {
        tableBottom = touchY;
        drawImageWithCuts();
    }

});

canvas.addEventListener("touchend", () => {
    selectedCutIndex = null;
    selectedHorizontal = null;
});

function getTouchX(event) {

    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;

    return (event.touches[0].clientX - rect.left) * scaleX;

}
function getTouchY(event) {

    const rect = canvas.getBoundingClientRect();

    const scaleY = canvas.height / rect.height;

    return (event.touches[0].clientY - rect.top) * scaleY;

}
createColumnsButton.addEventListener("click", () => {
    createColumnCards();
    showScreen("order");
});

function createColumnCards() {

    if (!loadedImage) return;

    columnsContainer.innerHTML = "";

    const sortedCuts = [...cuts].sort((a, b) => a - b);

    for (let i = 0; i < sortedCuts.length - 1; i++) {

        const startX = sortedCuts[i];
        const endX = sortedCuts[i + 1];
        const width = endX - startX;

        const card = document.createElement("div");
        card.draggable = true;
        card.dataset.index = i;
        card.className = "column-card";

        const columnCanvas = document.createElement("canvas");
        const columnCtx = columnCanvas.getContext("2d");

        columnCanvas.width = width;
        const cropHeight = tableBottom - tableTop;

        columnCanvas.height = cropHeight;

        columnCtx.drawImage(
            loadedImage,
            startX,
            tableTop,
            width,
            cropHeight,
            0,
            0,
            width,
            cropHeight
        );

        card.addEventListener("dragstart", () => {
            draggedCard = card;
        });

        card.addEventListener("dragover", (event) => {
            event.preventDefault();
        });

        card.addEventListener("drop", () => {

            if (draggedCard === card) return;

            const allCards = [...columnsContainer.children];

            const draggedIndex = allCards.indexOf(draggedCard);
            const targetIndex = allCards.indexOf(card);

            if (draggedIndex < targetIndex) {
                columnsContainer.insertBefore(draggedCard, card.nextSibling);
            } else {
                columnsContainer.insertBefore(draggedCard, card);
            }

        });
        const controls = document.createElement("div");
        controls.className = "card-controls";

        const leftButton = document.createElement("button");
        leftButton.textContent = "←";

        const rightButton = document.createElement("button");
        rightButton.textContent = "→";

        leftButton.addEventListener("click", () => {
            const previous = card.previousElementSibling;

            if (previous) {
                columnsContainer.insertBefore(card, previous);
            }
        });

        rightButton.addEventListener("click", () => {
            const next = card.nextElementSibling;

            if (next) {
                columnsContainer.insertBefore(next, card);
            }
        });

        controls.appendChild(leftButton);
        controls.appendChild(rightButton);

        card.columnCanvas = columnCanvas;
        card.appendChild(controls);
        card.appendChild(columnCanvas);
        columnsContainer.appendChild(card);
    }
}
function generateFinalCanvas() {

    const cards = [...columnsContainer.children];

    if (cards.length === 0 || !loadedImage) return null;

    const sortedCuts = [...cuts].sort((a, b) => a - b);

    const startX = sortedCuts[0];
    const endX = sortedCuts[sortedCuts.length - 1];

    const cropWidth = endX - startX;
    const cropHeight = tableBottom - tableTop;

    const exportCanvas = document.createElement("canvas");
    const exportCtx = exportCanvas.getContext("2d");

    exportCanvas.width = loadedImage.width;
    exportCanvas.height = loadedImage.height;

    // Dibujar original
    exportCtx.drawImage(loadedImage, 0, 0);

    // Limpiar zona empleados
    exportCtx.fillStyle = "white";
    exportCtx.fillRect(startX, tableTop, cropWidth, cropHeight);

    // Pegar columnas ordenadas
    let currentX = startX;

    cards.forEach((card) => {

        const columnCanvas = card.columnCanvas;

        exportCtx.drawImage(
            columnCanvas,
            currentX,
            tableTop
        );

        currentX += columnCanvas.width;

    });

    return exportCanvas;
}

downloadButton.addEventListener("click", () => {

    const exportCanvas = generateFinalCanvas();

    if (!exportCanvas) return;

    const link = document.createElement("a");

    link.download = "cuadrante-alex-final.png";
    link.href = exportCanvas.toDataURL();

    link.click();

});

backToAdjust.addEventListener("click", () => {
    showScreen("adjust");
});

backToOrder.addEventListener("click", () => {
    showScreen("order");
});

showResult.addEventListener("click", () => {

    const exportCanvas = generateFinalCanvas();

    if (!exportCanvas) return;

    resultPreview.innerHTML = "";

    exportCanvas.style.width = "100%";
    exportCanvas.style.borderRadius = "10px";

    resultPreview.appendChild(exportCanvas);

    showScreen("result");

});
downloadPdfButton.addEventListener("click", () => {

    const exportCanvas = generateFinalCanvas();

    if (!exportCanvas) return;

    const imgData = exportCanvas.toDataURL("image/jpeg", 1.0);

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4"
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const margin = 10;

    const usableWidth = pageWidth - margin * 2;
    const usableHeight = pageHeight - margin * 2;

    const imgRatio = exportCanvas.width / exportCanvas.height;
    const pageRatio = usableWidth / usableHeight;

    let finalWidth;
    let finalHeight;

    if (imgRatio > pageRatio) {
        finalWidth = usableWidth;
        finalHeight = usableWidth / imgRatio;
    } else {
        finalHeight = usableHeight;
        finalWidth = usableHeight * imgRatio;
    }

    const x = (pageWidth - finalWidth) / 2;
    const y = (pageHeight - finalHeight) / 2;

    pdf.addImage(imgData, "JPEG", x, y, finalWidth, finalHeight);

    pdf.save("cuadrante-alex-final.pdf");

});