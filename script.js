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
}

// Open the home tab once the page has loaded
document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("defaultOpen").click();
});
