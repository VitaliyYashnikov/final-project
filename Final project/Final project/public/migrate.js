import mysql from 'mysql2';

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'finaldb'
});

connection.connect((err) => {
    if (err) {
        console.error('Connection error:', err);
        process.exit(1);
    }

    console.log('Connected to MySQL');

    // Add serviceId column
    connection.query('ALTER TABLE meetings ADD COLUMN serviceId INT(35) DEFAULT NULL AFTER status', (err) => {
        if (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('Column serviceId already exists');
            } else {
                console.error('Error adding serviceId column:', err);
                connection.end();
                process.exit(1);
            }
        } else {
            console.log('✓ Added serviceId column');
        }

        // Drop notes column
        connection.query('ALTER TABLE meetings DROP COLUMN notes', (err) => {
            if (err) {
                if (err.code === 'ER_CANT_DROP_FIELD_OR_KEY') {
                    console.log('Column notes already dropped or does not exist');
                } else {
                    console.error('Error dropping notes column:', err);
                }
            } else {
                console.log('✓ Dropped notes column');
            }

            console.log('\nMigration completed!');
            connection.end();
        });
    });
});
