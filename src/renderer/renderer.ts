interface AppState {
  referencePath: string | null;
  targetPath: string | null;
  alignedPath: string | null;
}

const state: AppState = {
  referencePath: null,
  targetPath: null,
  alignedPath: null,
};

// DOM Elements
const loadReferenceBtn = document.getElementById('loadReference') as HTMLButtonElement;
const loadTargetBtn = document.getElementById('loadTarget') as HTMLButtonElement;
const alignButton = document.getElementById('alignButton') as HTMLButtonElement;
const exportButton = document.getElementById('exportButton') as HTMLButtonElement;

const referenceStatus = document.getElementById('referenceStatus') as HTMLParagraphElement;
const targetStatus = document.getElementById('targetStatus') as HTMLParagraphElement;
const statusMessage = document.getElementById('statusMessage') as HTMLSpanElement;

const referenceImage = document.getElementById('referenceImage') as HTMLImageElement;
const targetImage = document.getElementById('targetImage') as HTMLImageElement;
const resultImage = document.getElementById('resultImage') as HTMLImageElement;

const methodSelect = document.getElementById('method') as HTMLSelectElement;
const minMatchesInput = document.getElementById('minMatches') as HTMLInputElement;
const ratioTestInput = document.getElementById('ratioTest') as HTMLInputElement;
const ratioValue = document.getElementById('ratioValue') as HTMLSpanElement;

const scaleInfo = document.getElementById('scaleInfo') as HTMLParagraphElement;
const rotationInfo = document.getElementById('rotationInfo') as HTMLParagraphElement;
const matchesInfo = document.getElementById('matchesInfo') as HTMLParagraphElement;

// Utility Functions
function updateStatus(message: string) {
  statusMessage.textContent = message;
}

function displayImage(imgElement: HTMLImageElement, filePath: string) {
  imgElement.src = `file://${filePath}`;
  imgElement.classList.add('visible');
  if (imgElement.parentElement) {
    imgElement.parentElement.classList.add('has-image');
  }
}

function getFileName(filePath: string): string {
  return filePath.split('/').pop() || filePath.split('\\').pop() || 'Unknown';
}

// Event Handlers
loadReferenceBtn.addEventListener('click', async () => {
  const filePath = await window.electronAPI.openFileDialog();
  if (filePath) {
    state.referencePath = filePath;
    const fileName = getFileName(filePath);
    referenceStatus.textContent = `✓ ${fileName}`;
    referenceStatus.classList.add('loaded');
    displayImage(referenceImage, filePath);
    updateStatus(`Referencia cargada: ${fileName}`);
  }
});

loadTargetBtn.addEventListener('click', async () => {
  const filePath = await window.electronAPI.openFileDialog();
  if (filePath) {
    state.targetPath = filePath;
    const fileName = getFileName(filePath);
    targetStatus.textContent = `✓ ${fileName}`;
    targetStatus.classList.add('loaded');
    displayImage(targetImage, filePath);
    updateStatus(`Objetivo cargado: ${fileName}`);
  }
});

alignButton.addEventListener('click', async () => {
  if (!state.referencePath || !state.targetPath) {
    alert('Debe cargar ambas imágenes primero');
    return;
  }

  updateStatus('Alineando imágenes...');
  alignButton.disabled = true;

  try {
    const params = {
      referencePath: state.referencePath,
      targetPath: state.targetPath,
      method: methodSelect.value,
      minMatches: parseInt(minMatchesInput.value),
      ratioThreshold: parseFloat(ratioTestInput.value),
    };

    const result = await window.electronAPI.alignImages(params);

    if (result.success) {
      state.alignedPath = result.alignedImagePath;
      displayImage(resultImage, result.alignedImagePath);

      scaleInfo.textContent = `Escala: ${result.scale.toFixed(3)}`;
      rotationInfo.textContent = `Rotación: ${result.rotation.toFixed(2)}°`;
      matchesInfo.textContent = `Matches: ${result.matches}`;

      updateStatus(`✓ Alineación completada (${result.matches} matches)`);

      alert(
        `Imágenes alineadas correctamente\n` +
        `Matches: ${result.matches}\n` +
        `Escala: ${result.scale.toFixed(3)}\n` +
        `Rotación: ${result.rotation.toFixed(2)}°`
      );
    } else {
      updateStatus('Error en alineación');
      alert(
        `No se pudo alinear las imágenes.\n` +
        `Error: ${result.error}\n` +
        `Intente con otros parámetros o método diferente.`
      );
    }
  } catch (error: any) {
    updateStatus('Error');
    alert(`Error durante la alineación: ${error.message}`);
  } finally {
    alignButton.disabled = false;
  }
});

exportButton.addEventListener('click', async () => {
  if (!state.alignedPath) {
    alert('No hay imagen alineada para exportar');
    return;
  }

  const savePath = await window.electronAPI.saveFileDialog();
  if (savePath) {
    try {
      const result = await window.electronAPI.saveImage(state.alignedPath, savePath);
      if (result.success) {
        const fileName = getFileName(savePath);
        updateStatus(`✓ Exportado: ${fileName}`);
        alert(`Imagen guardada en:\n${savePath}`);
      } else {
        alert(`Error al guardar: ${result.error}`);
      }
    } catch (error: any) {
      alert(`Error al guardar: ${error.message}`);
    }
  }
});

ratioTestInput.addEventListener('input', () => {
  ratioValue.textContent = parseFloat(ratioTestInput.value).toFixed(2);
});

// Initialize
updateStatus('Listo');
