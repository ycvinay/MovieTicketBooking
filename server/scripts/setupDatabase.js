import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const setupDatabase = async () => {
    // First connect without database to create it
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '1234'
    });

    console.log('🔧 Setting up CineVerse database...\n');

    try {
        // Create database if not exists
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'cineverse_db'}`);
        console.log('✅ Database created/verified');

        // Use the database
        await connection.query(`USE ${process.env.DB_NAME || 'cineverse_db'}`);

        // Create Users table
        await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(20),
        password VARCHAR(255) NOT NULL,
        role ENUM('user', 'admin') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
        console.log('✅ Users table created');

        // Create Movies table
        await connection.query(`
      CREATE TABLE IF NOT EXISTS movies (
        id INT PRIMARY KEY AUTO_INCREMENT,
        title VARCHAR(200) NOT NULL,
        synopsis TEXT,
        director VARCHAR(100),
        cast_members TEXT,
        genre VARCHAR(100),
        duration VARCHAR(20),
        release_year INT,
        language VARCHAR(50),
        certificate VARCHAR(10),
        rating DECIMAL(3,1) DEFAULT 0,
        poster_url TEXT,
        backdrop_url TEXT,
        price_standard INT DEFAULT 150,
        price_premium INT DEFAULT 250,
        price_vip INT DEFAULT 400,
        is_now_showing BOOLEAN DEFAULT TRUE,
        is_featured BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        console.log('✅ Movies table created');

        // Create Theaters table
        await connection.query(`
      CREATE TABLE IF NOT EXISTS theaters (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        location VARCHAR(200),
        amenities TEXT,
        total_rows INT DEFAULT 10,
        seats_per_row INT DEFAULT 15,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        console.log('✅ Theaters table created');

        // Create Showtimes table
        await connection.query(`
      CREATE TABLE IF NOT EXISTS showtimes (
        id INT PRIMARY KEY AUTO_INCREMENT,
        movie_id INT NOT NULL,
        theater_id INT NOT NULL,
        show_date DATE NOT NULL,
        show_time TIME NOT NULL,
        available_seats INT DEFAULT 150,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
        FOREIGN KEY (theater_id) REFERENCES theaters(id) ON DELETE CASCADE
      )
    `);
        console.log('✅ Showtimes table created');

        // Create Bookings table
        await connection.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INT PRIMARY KEY AUTO_INCREMENT,
        booking_code VARCHAR(20) UNIQUE NOT NULL,
        user_id INT NOT NULL,
        movie_id INT NOT NULL,
        theater_id INT NOT NULL,
        showtime_id INT NOT NULL,
        show_date DATE NOT NULL,
        show_time TIME NOT NULL,
        seats TEXT NOT NULL,
        ticket_count INT NOT NULL,
        subtotal DECIMAL(10,2) NOT NULL,
        convenience_fee DECIMAL(10,2) DEFAULT 0,
        gst DECIMAL(10,2) DEFAULT 0,
        discount DECIMAL(10,2) DEFAULT 0,
        promo_code VARCHAR(50),
        total_amount DECIMAL(10,2) NOT NULL,
        payment_method VARCHAR(50),
        payment_status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'completed',
        booking_status ENUM('confirmed', 'cancelled', 'completed') DEFAULT 'confirmed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
        FOREIGN KEY (theater_id) REFERENCES theaters(id) ON DELETE CASCADE
      )
    `);
        console.log('✅ Bookings table created');

        // Create Booked Seats table (to track which seats are booked for a showtime)
        await connection.query(`
      CREATE TABLE IF NOT EXISTS booked_seats (
        id INT PRIMARY KEY AUTO_INCREMENT,
        showtime_id INT NOT NULL,
        seat_code VARCHAR(10) NOT NULL,
        booking_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (showtime_id) REFERENCES showtimes(id) ON DELETE CASCADE,
        FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
        UNIQUE KEY unique_seat (showtime_id, seat_code)
      )
    `);
        console.log('✅ Booked Seats table created');

        // Create Food Orders table
        await connection.query(`
      CREATE TABLE IF NOT EXISTS food_orders (
        id INT PRIMARY KEY AUTO_INCREMENT,
        booking_id INT NOT NULL,
        item_name VARCHAR(100) NOT NULL,
        quantity INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
      )
    `);
        console.log('✅ Food Orders table created');

        // Create Favorites table
        await connection.query(`
      CREATE TABLE IF NOT EXISTS favorites (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        movie_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
        UNIQUE KEY unique_favorite (user_id, movie_id)
      )
    `);
        console.log('✅ Favorites table created');

        // Create Promo Codes table
        await connection.query(`
      CREATE TABLE IF NOT EXISTS promo_codes (
        id INT PRIMARY KEY AUTO_INCREMENT,
        code VARCHAR(50) UNIQUE NOT NULL,
        description VARCHAR(200),
        discount_type ENUM('percentage', 'flat') NOT NULL,
        discount_value DECIMAL(10,2) NOT NULL,
        max_discount DECIMAL(10,2),
        min_order DECIMAL(10,2) DEFAULT 0,
        valid_from DATE,
        valid_until DATE,
        usage_limit INT DEFAULT 100,
        times_used INT DEFAULT 0,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
        console.log('✅ Promo Codes table created');

        console.log('\n🎉 Database setup completed successfully!');
        console.log('📌 Run "npm run db:seed" to add sample data');

    } catch (error) {
        console.error('❌ Error setting up database:', error.message);
    } finally {
        await connection.end();
    }
};

setupDatabase();
