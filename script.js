function openTab(evt, tabName) {
    // Hide every tab panel and clear the active state from all buttons
    var tabcontent = document.getElementsByClassName("tabcontent");
    for (var i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = "none";
    }

    var tablinks = document.getElementsByClassName("tablinks");
    for (var j = 0; j < tablinks.length; j++) {
        tablinks[j].classList.remove("active");
        tablinks[j].setAttribute("aria-selected", "false");
    }

    // Show the selected panel and mark its button as active
    document.getElementById(tabName).style.display = "block";
    evt.currentTarget.classList.add("active");
    evt.currentTarget.setAttribute("aria-selected", "true");

    if (tabName === "photos") {
        document.body.classList.add("photos-open");
        requestAnimationFrame(function () {
            layoutGallery(true);
        });
    } else {
        document.body.classList.remove("photos-open");
    }
}

/* ---------- Nuotraukų galerija ---------- */

// Sumaišome taip, kad gretimų nuotraukų proporcijos skirtųsi
// (portretinė – gulsčia – portretinė ...), bet nekeičiame pačių nuotraukų.
function arrangePhotos(photos) {
    var pool = photos.slice();
    var result = [];

    while (pool.length > 0) {
        var index = 0;

        if (result.length > 0) {
            var prevIsWide = result[result.length - 1].width >= result[result.length - 1].height;
            for (var i = 0; i < pool.length; i++) {
                var isWide = pool[i].width >= pool[i].height;
                if (isWide !== prevIsWide) {
                    index = i;
                    break;
                }
            }
        }

        result.push(pool.splice(index, 1)[0]);
    }

    return result;
}

var galleryWidth = 0;
var photoDataLoaded = false;

function layoutGallery(force) {
    var gallery = document.getElementById("gallery");
    if (!gallery) {
        return;
    }

    var photos = window.VUAK_PHOTOS || [];

    if (photos.length === 0) {
        // Kol sąrašas dar neįkeltas, neparodome klaidingo pranešimo.
        gallery.innerHTML = photoDataLoaded ? '<p class="gallery-empty">Nuotraukų kol kas nėra.</p>' : "";
        gallery.style.height = "";
        galleryWidth = 0;
        return;
    }

    // Kol skirtukas paslėptas, plotis yra 0 – tada nieko nedarome.
    var available = gallery.clientWidth;
    if (available === 0) {
        return;
    }

    // Jei plotis nepasikeitė, išdėstymo per naujo nebekuriame.
    if (!force && gallery.children.length > 0 && Math.abs(available - galleryWidth) < 1) {
        return;
    }
    galleryWidth = available;

    var narrow = available < 560;
    var gap = narrow ? 10 : 14;
    var minColumn = 320;
    var maxColumns = 4;
    var columns = Math.max(1, Math.min(maxColumns, Math.floor((available + gap) / (minColumn + gap))));
    var columnWidth = (available - gap * (columns - 1)) / columns;

    // Stulpelių aukščiai – naują nuotrauką visada dedame į žemiausią stulpelį.
    var heights = [];
    for (var c = 0; c < columns; c++) {
        heights.push(0);
    }

    var fragment = document.createDocumentFragment();

    arrangePhotos(photos).forEach(function (photo) {
        var ratio = photo.height > 0 ? photo.width / photo.height : 1;
        var width = columnWidth;
        var height = width / ratio;

        var column = 0;
        for (var i = 1; i < columns; i++) {
            if (heights[i] < heights[column] - 0.5) {
                column = i;
            }
        }

        var link = document.createElement("a");
        link.className = "photo-item";
        link.href = photo.src;
        link.target = "_blank";
        link.rel = "noopener";
        link.style.left = column * (columnWidth + gap) + "px";
        link.style.top = heights[column] + "px";
        link.style.width = width + "px";
        link.style.height = height + "px";

        var img = document.createElement("img");
        img.src = photo.src;
        img.alt = photo.alt || "VUAK nuotrauka";
        img.width = photo.width;
        img.height = photo.height;
        img.loading = "lazy";

        link.appendChild(img);
        fragment.appendChild(link);

        heights[column] += height + gap;
    });

    gallery.replaceChildren(fragment);
    gallery.style.height = Math.max.apply(null, heights) - gap + "px";
}

var galleryResizeTimer;
window.addEventListener("resize", function () {
    clearTimeout(galleryResizeTimer);
    galleryResizeTimer = setTimeout(function () {
        layoutGallery();
    }, 150);
});

// Nuotraukų sąrašą įkeliame su unikaliu adresu, kad naršyklė
// neparodytų pasenusio sąrašo po naujų nuotraukų įkėlimo.
function loadPhotoData() {
    var script = document.createElement("script");
    script.src = "photos-data.js?v=" + Date.now();
    script.async = true;
    script.onload = function () {
        photoDataLoaded = true;
        var photos = document.getElementById("photos");
        if (photos && photos.style.display === "block") {
            layoutGallery(true);
        }
    };
    script.onerror = function () {
        photoDataLoaded = true;
        var photos = document.getElementById("photos");
        if (photos && photos.style.display === "block") {
            layoutGallery(true);
        }
    };
    document.head.appendChild(script);
}

// Kai atsiranda / dingsta slinkties juosta, pasikeičia galerijos plotis –
// tokiu atveju išdėstome nuotraukas iš naujo.
if (window.ResizeObserver) {
    var galleryEl = document.getElementById("gallery");
    if (galleryEl) {
        new ResizeObserver(function () {
            layoutGallery();
        }).observe(galleryEl);
    }
}

// Open the home tab once the page has loaded
document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("defaultOpen").click();
    loadPhotoData();
});
