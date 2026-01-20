# File Sorter Utility (Sortify)

This is a small command-line tool I built for my Node.js assignment. It helps organize messy folders by moving files into specific sub-folders based on their file type.

## 1. The Problem I am Solving
Like many people, my "Downloads" folder is always a mess. I download assignments, images, songs, and software installers, and they all pile up in one place.

When I need to find a specific PDF or image, I have to scroll through hundreds of files. Manually creating folders like "Images" or "Docs" and dragging files into them takes a lot of time and is boring. I wanted to write a script that does this cleanup work for me instantly.

## 2. How to Run My Program

### Prerequisites
* You need to have **Node.js** installed on your computer.

### Installation
1.  Download or unzip the project folder.
2.  Open your terminal (command prompt) inside the folder.
3.  Install the required libraries by running:
    ```bash
    npm install
    ```

### Usage
To organize a folder, simply run the command and give it the path to the folder you want to clean.

**Standard Run:**
```bash
node index.js ./my-messy-folder