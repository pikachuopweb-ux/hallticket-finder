const url = "halltickets.pdf";

let pdfDoc = null;
let currentPageNum = null;

async function searchPDF() {

    let roll = document.getElementById("roll").value
    .replace(/[\s-]/g, "");
    let status = document.getElementById("status");

    if (!roll) {
        status.innerText = "Enter roll number!";
        return;
    }

    status.innerText = "Searching... ⏳";

    pdfDoc = await pdfjsLib.getDocument(url).promise;

    for (let i = 1; i <= pdfDoc.numPages; i++) {

        let page = await pdfDoc.getPage(i);
        let textContent = await page.getTextContent();

        let text = textContent.items
            .map(item => item.str)
            .join("")
            .replace(/[\s-]/g, ""); // removes spaces + hyphens

        if (text.includes(roll)) {
            status.innerText = "Found on page " + i;
            showPage(i);
            return;
        }
    }

    status.innerText = "❌ Hall Ticket Not Found";
}

async function showPage(pageNum) {
    currentPageNum = pageNum; // store page

    let page = await pdfDoc.getPage(pageNum);
    let canvas = document.getElementById("pdfViewer");
    let context = canvas.getContext("2d");

    let viewport = page.getViewport({ scale: 1.5 });

    canvas.height = viewport.height;
    canvas.width = viewport.width;

    await page.render({
        canvasContext: context,
        viewport: viewport
    }).promise;
}

async function downloadPagePDF() {

    let canvas = document.getElementById("pdfViewer");

    if (!currentPageNum) {
        alert("No page to download!");
        return;
    }

    const { jsPDF } = window.jspdf;

    let imgData = canvas.toDataURL("image/png");

    let pdf = new jsPDF({
        orientation: "portrait",
        unit: "px",
        format: [canvas.width, canvas.height]
    });

    pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);

    pdf.save("HallTicket_Page_" + currentPageNum + ".pdf");
}
