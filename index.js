#!/usr/bin/env node

import fs from 'fs/promises';
import path from 'path';
import { program } from 'commander';
import chalk from 'chalk';

// --- Configuration: File Categories ---
const CATEGORIES = {
    Images: ['.jpg', '.jpeg', '.png', '.gif', '.svg', '.webp'],
    Documents: ['.pdf', '.doc', '.docx', '.txt', '.xlsx', '.ppt', '.csv'],
    Video: ['.mp4', '.mkv', '.avi', '.mov'],
    Audio: ['.mp3', '.wav', '.flac'],
    Archives: ['.zip', '.rar', '.tar', '.gz', '.7z'],
    Installers: ['.exe', '.dmg', '.pkg', '.msi', '.deb'],
    Code: ['.js', '.py', '.html', '.css', '.json', '.java']
};

// --- Helper Functions ---

/**
 * Determines the category based on file extension.
 */
const getCategory = (ext) => {
    for (const [category, extensions] of Object.entries(CATEGORIES)) {
        if (extensions.includes(ext.toLowerCase())) {
            return category;
        }
    }
    return 'Misc';
};

/**
 * Handles filename collisions by appending a counter (e.g., file(1).txt).
 */
const getUniquePath = async (targetPath) => {
    let finalPath = targetPath;
    let counter = 1;
    const parsed = path.parse(targetPath);

    try {
        while (true) {
            await fs.access(finalPath); // Check if file exists
            // If we are here, file exists, so generate new name
            finalPath = path.join(parsed.dir, `${parsed.name}(${counter})${parsed.ext}`);
            counter++;
        }
    } catch (error) {
        // If fs.access throws, the file does NOT exist, which is what we want
        return finalPath;
    }
};

/**
 * The core logic to organize the directory.
 */
const organizeDirectory = async (dirPath, options) => {
    try {
        const absolutePath = path.resolve(dirPath);

        // Validate directory
        try {
            const stats = await fs.stat(absolutePath);
            if (!stats.isDirectory()) {
                console.error(chalk.red(`Error: ${absolutePath} is not a directory.`));
                process.exit(1);
            }
        } catch (err) {
            console.error(chalk.red(`Error: Directory not found at ${absolutePath}`));
            process.exit(1);
        }

        console.log(chalk.blue(`\nScanning: ${absolutePath}...`));

        const files = await fs.readdir(absolutePath);
        let moveCount = 0;

        for (const file of files) {
            const srcPath = path.join(absolutePath, file);
            const stat = await fs.stat(srcPath);

            // Skip directories and system files
            if (stat.isDirectory() || file.startsWith('.')) continue;

            const ext = path.extname(file);
            const category = getCategory(ext);

            // Skip uncategorized if strict mode is on (optional logic)
            if (category === 'Misc' && options.strict) continue;

            const categoryFolder = path.join(absolutePath, category);

            // Create Category Folder if it doesn't exist
            try {
                await fs.access(categoryFolder);
            } catch {
                if (!options.dryRun) {
                    await fs.mkdir(categoryFolder);
                }
            }

            // Calculate Destination
            const destPathRaw = path.join(categoryFolder, file);
            const destPath = await getUniquePath(destPathRaw);

            // Execute Move
            if (!options.dryRun) {
                await fs.rename(srcPath, destPath);
                console.log(chalk.green(`✔ Moved: ${file} -> ${category}/`));
            } else {
                console.log(chalk.yellow(`[DRY RUN] Would move: ${file} -> ${category}/`));
            }

            moveCount++;
        }

        if (moveCount === 0) {
            console.log(chalk.yellow('No files needed organizing.'));
        } else {
            console.log(chalk.bold.green(`\nSuccess! Organized ${moveCount} files.`));
        }

    } catch (error) {
        console.error(chalk.red('Unexpected Error:', error.message));
    }
};

// --- CLI Configuration ---
program
    .name('sortify')
    .description('CLI to organize files in a directory by type')
    .version('1.0.0')
    .argument('<path>', 'directory to organize')
    .option('-d, --dry-run', 'simulate the organization without moving files')
    .action((path, options) => {
        organizeDirectory(path, options);
    });

program.parse();