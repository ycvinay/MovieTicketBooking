import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const seedData = async () => {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    console.log('🌱 Seeding CineVerse database...\n');

    try {
        // Clear existing data
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('TRUNCATE TABLE booked_seats');
        await connection.query('TRUNCATE TABLE food_orders');
        await connection.query('TRUNCATE TABLE bookings');
        await connection.query('TRUNCATE TABLE favorites');
        await connection.query('TRUNCATE TABLE showtimes');
        await connection.query('TRUNCATE TABLE movies');
        await connection.query('TRUNCATE TABLE theaters');
        await connection.query('TRUNCATE TABLE promo_codes');
        await connection.query('TRUNCATE TABLE users');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');
        console.log('✅ Cleared existing data');

        // Seed Admin User
        const adminPassword = await bcrypt.hash('admin123', 10);
        await connection.query(`
      INSERT INTO users (name, email, phone, password, role) VALUES
      ('Admin', 'admin@cineverse.com', '9999999999', ?, 'admin')
    `, [adminPassword]);
        console.log('✅ Admin user created (admin@cineverse.com / admin123)');

        // Seed Movies
        const movies = [
            {
                title: 'Galactic Odyssey',
                synopsis: 'A breathtaking journey through the cosmos as humanity takes its first steps toward interstellar colonization. When a mysterious signal is detected from a distant galaxy, a team of astronauts embarks on a mission that will change the course of human history.',
                director: 'Christopher Nolan',
                cast: 'Matthew McConaughey, Anne Hathaway, Jessica Chastain',
                genre: 'Sci-Fi,Adventure',
                duration: '2h 49m',
                release_year: 2024,
                language: 'English',
                certificate: 'PG-13',
                rating: 8.9,
                poster_url: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=400&h=600&fit=crop',
                backdrop_url: 'https://images.unsplash.com/photo-1462332420958-a05d1e002413?w=1920&h=1080&fit=crop',
                price_standard: 200,
                price_premium: 350,
                price_vip: 500,
                is_featured: true
            },
            {
                title: 'Shadow Protocol',
                synopsis: 'In the world of international espionage, nothing is as it seems. A rogue agent must navigate through a web of deception to uncover a conspiracy that threatens global security.',
                director: 'Denis Villeneuve',
                cast: 'Tom Hardy, Charlize Theron, Oscar Isaac',
                genre: 'Action,Thriller,Spy',
                duration: '2h 15m',
                release_year: 2024,
                language: 'English',
                certificate: 'R',
                rating: 8.5,
                poster_url: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=600&fit=crop',
                backdrop_url: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=1920&h=1080&fit=crop',
                price_standard: 180,
                price_premium: 300,
                price_vip: 450,
                is_featured: true
            },
            {
                title: 'The Last Kingdom',
                synopsis: 'An epic tale of honor, betrayal, and redemption set in medieval Europe. A fallen knight must reclaim his honor and save his kingdom from an ancient evil.',
                director: 'Ridley Scott',
                cast: 'Christian Bale, Cate Blanchett, Michael Fassbender',
                genre: 'Drama,Action,Adventure',
                duration: '2h 35m',
                release_year: 2024,
                language: 'English',
                certificate: 'PG-13',
                rating: 8.7,
                poster_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=600&fit=crop',
                backdrop_url: 'https://images.unsplash.com/photo-1533240332962-c3a7120c1cc0?w=1920&h=1080&fit=crop',
                price_standard: 200,
                price_premium: 350,
                price_vip: 500,
                is_featured: false
            },
            {
                title: 'Midnight in Paris',
                synopsis: 'A nostalgic journey through time as a writer discovers a mysterious portal that transports him to the golden age of Paris in the 1920s.',
                director: 'Woody Allen',
                cast: 'Owen Wilson, Rachel McAdams, Marion Cotillard',
                genre: 'Romance,Comedy,Fantasy',
                duration: '1h 54m',
                release_year: 2024,
                language: 'English',
                certificate: 'PG-13',
                rating: 8.2,
                poster_url: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=400&h=600&fit=crop',
                backdrop_url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1920&h=1080&fit=crop',
                price_standard: 150,
                price_premium: 250,
                price_vip: 400,
                is_featured: false
            },
            {
                title: 'Echoes of Tomorrow',
                synopsis: 'In a dystopian future where memories can be extracted and sold, a memory thief discovers a truth that could change everything.',
                director: 'The Wachowskis',
                cast: 'Keanu Reeves, Zendaya, Timothée Chalamet',
                genre: 'Sci-Fi,Thriller',
                duration: '2h 22m',
                release_year: 2024,
                language: 'English',
                certificate: 'R',
                rating: 8.4,
                poster_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=600&fit=crop',
                backdrop_url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1920&h=1080&fit=crop',
                price_standard: 200,
                price_premium: 350,
                price_vip: 500,
                is_featured: true
            },
            {
                title: 'The Heist',
                synopsis: 'A notorious thief assembles an elite team for one last job - stealing a priceless artifact from the most secure vault in the world.',
                director: 'Steven Soderbergh',
                cast: 'George Clooney, Brad Pitt, Julia Roberts',
                genre: 'Crime,Thriller',
                duration: '2h 5m',
                release_year: 2024,
                language: 'English',
                certificate: 'PG-13',
                rating: 8.1,
                poster_url: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=400&h=600&fit=crop',
                backdrop_url: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1920&h=1080&fit=crop',
                price_standard: 180,
                price_premium: 300,
                price_vip: 450,
                is_featured: false
            }
        ];

        for (const movie of movies) {
            await connection.query(`
        INSERT INTO movies (title, synopsis, director, cast_members, genre, duration, release_year, language, certificate, rating, poster_url, backdrop_url, price_standard, price_premium, price_vip, is_featured) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [movie.title, movie.synopsis, movie.director, movie.cast, movie.genre, movie.duration, movie.release_year, movie.language, movie.certificate, movie.rating, movie.poster_url, movie.backdrop_url, movie.price_standard, movie.price_premium, movie.price_vip, movie.is_featured]);
        }
        console.log(`✅ ${movies.length} movies added`);

        // Seed Theaters
        const theaters = [
            { name: 'CineVerse IMAX', location: 'Downtown Mall, 5th Avenue', amenities: 'IMAX,Dolby Atmos,Recliner Seats,Parking' },
            { name: 'CineVerse 4DX', location: 'Central Plaza, Main Street', amenities: '4DX,Dolby Sound,Premium Seating,Food Court' },
            { name: 'CineVerse Gold', location: 'Riverside Complex, Park Road', amenities: 'Gold Class,Lounge,Fine Dining,Valet Parking' }
        ];

        for (const theater of theaters) {
            await connection.query(`
        INSERT INTO theaters (name, location, amenities) VALUES (?, ?, ?)
      `, [theater.name, theater.location, theater.amenities]);
        }
        console.log(`✅ ${theaters.length} theaters added`);

        // Seed Showtimes (next 7 days)
        const showtimes = ['10:00', '13:30', '17:00', '20:30', '23:00'];
        const today = new Date();

        for (let day = 0; day < 7; day++) {
            const date = new Date(today);
            date.setDate(date.getDate() + day);
            const dateStr = date.toISOString().split('T')[0];

            for (let movieId = 1; movieId <= movies.length; movieId++) {
                for (let theaterId = 1; theaterId <= theaters.length; theaterId++) {
                    for (const time of showtimes) {
                        await connection.query(`
              INSERT INTO showtimes (movie_id, theater_id, show_date, show_time, available_seats)
              VALUES (?, ?, ?, ?, 150)
            `, [movieId, theaterId, dateStr, time]);
                    }
                }
            }
        }
        console.log('✅ Showtimes generated for next 7 days');

        // Seed Promo Codes
        const promoCodes = [
            { code: 'FIRST50', description: '50% off on first booking', discount_type: 'percentage', discount_value: 50, max_discount: 200, min_order: 200 },
            { code: 'CINEVERSE100', description: '₹100 off on orders above ₹500', discount_type: 'flat', discount_value: 100, max_discount: 100, min_order: 500 },
            { code: 'WEEKEND20', description: '20% off on weekend bookings', discount_type: 'percentage', discount_value: 20, max_discount: 150, min_order: 300 },
            { code: 'FLAT50', description: 'Flat ₹50 off', discount_type: 'flat', discount_value: 50, max_discount: 50, min_order: 100 }
        ];

        for (const promo of promoCodes) {
            await connection.query(`
        INSERT INTO promo_codes (code, description, discount_type, discount_value, max_discount, min_order, valid_until)
        VALUES (?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 90 DAY))
      `, [promo.code, promo.description, promo.discount_type, promo.discount_value, promo.max_discount, promo.min_order]);
        }
        console.log(`✅ ${promoCodes.length} promo codes added`);

        console.log('\n🎉 Database seeding completed successfully!');
        console.log('📌 You can now start the server with "npm run dev"');

    } catch (error) {
        console.error('❌ Error seeding database:', error.message);
    } finally {
        await connection.end();
    }
};

seedData();
