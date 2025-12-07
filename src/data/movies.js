// Mock movie data for CineVerse
export const movies = [
    {
        id: 1,
        title: "Galactic Odyssey",
        genre: ["Sci-Fi", "Adventure"],
        rating: 8.7,
        duration: "2h 35m",
        releaseYear: 2024,
        language: "English",
        certificate: "UA",
        director: "Christopher Nolan",
        cast: ["Leonardo DiCaprio", "Margot Robbie", "Tom Hardy"],
        synopsis: "A thrilling journey across the cosmos as humanity's last hope embarks on an interstellar mission to find a new home among the stars.",
        poster: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=400&h=600&fit=crop",
        backdrop: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1920&h=1080&fit=crop",
        trailerUrl: "#",
        nowShowing: true,
        featured: true,
        price: { standard: 250, premium: 400, vip: 600 }
    },
    {
        id: 2,
        title: "The Last Kingdom",
        genre: ["Action", "Drama"],
        rating: 8.4,
        duration: "2h 48m",
        releaseYear: 2024,
        language: "English",
        certificate: "A",
        director: "Denis Villeneuve",
        cast: ["Timothée Chalamet", "Zendaya", "Oscar Isaac"],
        synopsis: "An epic tale of power, betrayal, and redemption set in a sprawling medieval kingdom where alliances shift like desert sands.",
        poster: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=600&fit=crop",
        backdrop: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1920&h=1080&fit=crop",
        trailerUrl: "#",
        nowShowing: true,
        featured: true,
        price: { standard: 280, premium: 450, vip: 700 }
    },
    {
        id: 3,
        title: "Neon Nights",
        genre: ["Thriller", "Crime"],
        rating: 8.1,
        duration: "2h 12m",
        releaseYear: 2024,
        language: "English",
        certificate: "A",
        director: "David Fincher",
        cast: ["Ryan Gosling", "Ana de Armas", "Jared Leto"],
        synopsis: "In the neon-lit streets of a cyberpunk metropolis, a detective uncovers a conspiracy that threatens to unravel the fabric of society.",
        poster: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=600&fit=crop",
        backdrop: "https://images.unsplash.com/photo-1493612276216-ee3925520721?w=1920&h=1080&fit=crop",
        trailerUrl: "#",
        nowShowing: true,
        featured: false,
        price: { standard: 220, premium: 380, vip: 550 }
    },
    {
        id: 4,
        title: "Echoes of Tomorrow",
        genre: ["Sci-Fi", "Romance"],
        rating: 7.9,
        duration: "2h 05m",
        releaseYear: 2024,
        language: "English",
        certificate: "UA",
        director: "Greta Gerwig",
        cast: ["Florence Pugh", "Saoirse Ronan", "Adam Driver"],
        synopsis: "A love story that transcends time itself, as two souls find each other across different eras through a mysterious connection.",
        poster: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&h=600&fit=crop",
        backdrop: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1920&h=1080&fit=crop",
        trailerUrl: "#",
        nowShowing: true,
        featured: false,
        price: { standard: 200, premium: 350, vip: 500 }
    },
    {
        id: 5,
        title: "Shadow Protocol",
        genre: ["Action", "Spy"],
        rating: 8.3,
        duration: "2h 22m",
        releaseYear: 2024,
        language: "English",
        certificate: "UA",
        director: "Christopher McQuarrie",
        cast: ["Tom Cruise", "Rebecca Ferguson", "Henry Cavill"],
        synopsis: "An elite operative must go rogue to prevent a global catastrophe orchestrated by a shadowy organization with ties to world governments.",
        poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=600&fit=crop",
        backdrop: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=1920&h=1080&fit=crop",
        trailerUrl: "#",
        nowShowing: true,
        featured: true,
        price: { standard: 300, premium: 480, vip: 750 }
    },
    {
        id: 6,
        title: "Whispers in the Dark",
        genre: ["Horror", "Mystery"],
        rating: 7.6,
        duration: "1h 58m",
        releaseYear: 2024,
        language: "English",
        certificate: "A",
        director: "Ari Aster",
        cast: ["Toni Collette", "Mia Goth", "Bill Skarsgård"],
        synopsis: "A family moves into an old mansion, only to discover that the walls hold secrets too terrifying to comprehend.",
        poster: "https://images.unsplash.com/photo-1509248961602-4593d84a0394?w=400&h=600&fit=crop",
        backdrop: "https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=1920&h=1080&fit=crop",
        trailerUrl: "#",
        nowShowing: true,
        featured: false,
        price: { standard: 180, premium: 320, vip: 480 }
    }
];

export const theaters = [
    {
        id: 1,
        name: "CineVerse IMAX",
        location: "Downtown Mall, City Center",
        amenities: ["IMAX", "Dolby Atmos", "Recliner Seats", "F&B Service"],
        showtimes: ["10:00 AM", "1:30 PM", "5:00 PM", "8:30 PM", "11:00 PM"]
    },
    {
        id: 2,
        name: "CineVerse Premium",
        location: "Phoenix Mall, Westside",
        amenities: ["4K Laser", "Dolby Atmos", "Premium Seating", "Lounge Access"],
        showtimes: ["11:00 AM", "2:30 PM", "6:00 PM", "9:30 PM"]
    },
    {
        id: 3,
        name: "CineVerse Classic",
        location: "Central Plaza, Eastside",
        amenities: ["Digital 2K", "Surround Sound", "Standard Seating"],
        showtimes: ["9:30 AM", "12:30 PM", "3:30 PM", "6:30 PM", "9:30 PM"]
    }
];

// Generate seat layout for a theater
export const generateSeats = (rows = 10, seatsPerRow = 14) => {
    const seats = [];
    const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

    for (let i = 0; i < rows; i++) {
        const row = [];
        const rowType = i < 2 ? 'vip' : i < 4 ? 'premium' : 'standard';

        for (let j = 1; j <= seatsPerRow; j++) {
            // Create aisle in the middle
            if (j === 4 || j === 11) {
                row.push({ id: `${rowLabels[i]}-aisle-${j}`, type: 'aisle' });
            }

            // Randomly mark some seats as booked (for demo)
            const isBooked = Math.random() < 0.3;

            row.push({
                id: `${rowLabels[i]}${j}`,
                row: rowLabels[i],
                number: j,
                type: rowType,
                status: isBooked ? 'booked' : 'available',
                price: rowType === 'vip' ? 600 : rowType === 'premium' ? 400 : 250
            });
        }
        seats.push(row);
    }

    return seats;
};

export const getMovieById = (id) => {
    return movies.find(movie => movie.id === parseInt(id));
};

export const getFeaturedMovies = () => {
    return movies.filter(movie => movie.featured);
};

export const getNowShowingMovies = () => {
    return movies.filter(movie => movie.nowShowing);
};
