import pool from '../db/pgSQL.js';

// LOCAL AUTH
export const getUserByEmail = async (email) => {
    const result = await pool.query(
        `SELECT id, name, email, password_hash, role
        FROM users
        WHERE LOWER(email) = LOWER($1)
        LIMIT 1`,
        [email]
    );

    return result.rows[0] || null;
};

export const createUser = async (name, email, passwordHash) => {
    const result = await pool.query(
        `INSERT INTO users (name, email, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, name, email, role`,
        [name, email, passwordHash]
    );

    return result.rows[0];
};

// GOOGLE AUTH
export const getUserByGoogleId = async (googleId) => {
    const result = await pool.query(
        `SELECT id, name, email, role
        FROM users
        WHERE google_id = $1
        LIMIT 1`,
        [googleId]
    );

    return result.rows [0] || null;
};

export const createGoogleUser = async (name, email, googleId) => {
    const result = await pool.query(
        `INSERT INTO users (name, email, google_id)
        VALUES ($1, $2, $3)
        RETURNING id, name, email, role`,
        [name, email, googleId]
    );
    return result.rows[0];
};

// USER PROFILE
export const getUserProfile = async (userId) => {

    const result = await pool.query(
        `SELECT 
            id, 
            name, 
            email,
            (password_hash IS NOT NULL) AS has_password
        FROM users
        WHERE id = $1`,
        [userId]
    );

    return result.rows[0];
};

export const updateUserName = async (userId, name) => {
    const result = await pool.query(
            `UPDATE users
            SET name = $1
            WHERE id = $2
            RETURNING id, name, email`,
            [name, userId]
        );

        return result.rows[0];
};


// PASSWORD MANAGEMENT
export const getUserPassword = async (userId) => {
    const result = await pool.query(
            `SELECT password_hash
            FROM users
            WHERE id = $1`,
            [userId]
        );

        return result.rows[0];
}

export const updateUserPassword = async (userId, newHash) => {
    const result = await pool.query(
            `UPDATE users
            SET password_hash = $1
            WHERE id = $2`,
            [newHash, userId]
        );

        return result.rowCount === 1;
}

// ROLE MANAGEMENT
export const getUserByRole = async (role) => {
    const result = await pool.query(
            `SELECT id, name, email, role
            FROM users
            WHERE role = $1
            ORDER BY name`,
            [role]
        );

    return result.rows;
}

export const getUserRole = async (userId) => {
    const result = await pool.query(
            `SELECT role 
            FROM users 
            WHERE id = $1`, 
            [userId]
        );

        return result.rows[0]?.role || null;
}

export const updateUserRole = async (
    userId, 
    newRole, 
    currentRole
) => {
    const result = await pool.query(
        `UPDATE users
        SET role = $1
        WHERE id = $2 
            AND role = $3
        RETURNING id`,
        [newRole, userId, currentRole]
    );
    return result.rowCount === 1;
}

// employee permissions
export const getEmployeePermissions = async (userId) => {
    const result = await pool.query(
        `SELECT ep.permission
        FROM employee_permissions ep
        JOIN users u 
            ON u.id = ep.user_id
        WHERE ep.user_id = $1
            AND u.role = 'employee'
        ORDER BY ep.permissions`,
        [userId]
    );

    return result.rows.map(row => row.permission);
};

// check individual employee permission
export const hasPermission = async (userId, permission) => {
    const result = await pool.query(
            `SELECT 1
            FROM employee_permission ep
                JOIN users u 
                    ON u.id = ep.user_id
            WHERE ep.user_id = $1
                AND ep.permission = $2
                AND u.role = 'employee'`,
            [userId, permission]
    );

    return result.rowCount === 1;
};