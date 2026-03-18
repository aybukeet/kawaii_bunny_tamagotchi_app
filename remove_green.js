const Jimp = require('jimp');

async function removeGreenScreen() {
    try {
        console.log("Loading image...");
        const image = await Jimp.read('./assets/bunny_pixel_green.png');
        
        console.log("Processing pixels...");
        // Define what we consider "green background"
        // Target is #00FF00
        image.scan(0, 0, image.bitmap.width, image.bitmap.height, function(x, y, idx) {
            const r = this.bitmap.data[idx + 0];
            const g = this.bitmap.data[idx + 1];
            const b = this.bitmap.data[idx + 2];
            
            // If the pixel is strongly green (mostly backgrounds)
            // Or if it's EXACTLY the background color
            if (g > 150 && r < 100 && b < 100) {
                // Set alpha to 0 completely
                this.bitmap.data[idx + 3] = 0;
            } else if (g > r + 30 && g > b + 30 && g > 100) {
                // Anti-aliased edge: partial transparency, remove green cast
                // Make it towards gray/black with low alpha
                const avg = (r + b) / 2;
                this.bitmap.data[idx + 0] = avg;
                this.bitmap.data[idx + 1] = avg;
                this.bitmap.data[idx + 2] = avg;
                this.bitmap.data[idx + 3] = 100; // semi-transparent
            }
        });
        
        console.log("Saving image as bunny_pixel_alpha.png...");
        await image.writeAsync('./assets/bunny_pixel_alpha.png');
        console.log("Done!");
    } catch(e) {
        console.error("Error", e);
    }
}

removeGreenScreen();
