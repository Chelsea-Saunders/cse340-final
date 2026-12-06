import pool from '../db/pgSQL.js';

// employee permissions
export const getEmployeePermissions = async (userId) => {
    const result = await pool.query(
        `SELECT ep.permission
        FROM employee_permissions ep
        JOIN users u 
            ON u.id = ep.user_id
        WHERE ep.user_id = $1
            AND u.role = 'employee'
        ORDER BY ep.permission`,
        [userId]
    );

    return result.rows.map(row => row.permission);
};

// check individual employee permission
export const hasPermission = async (userId, permission) => {
    const result = await pool.query(
            `SELECT 1
            FROM employee_permissions ep
                JOIN users u 
                    ON u.id = ep.user_id
            WHERE ep.user_id = $1
                AND ep.permission = $2
                AND u.role = 'employee'`,
            [userId, permission]
    );

    return result.rowCount === 1;
};

// get employee and their assigned permissions
export const getEmployees = async () => {
    const result = await pool.query(
        `SELECT
            u.id,
            u.name,
            u.email,
            u.role,
            COALESCE(
                ARRAY_AGG(
                    ep.permission ORDER BY ep.permission
                ) FILTER (
                    WHERE ep.permission IS NOT NULL
                ),
                ARRAY[]::varchar[]
            ) AS permissions
        FROM users u
            LEFT JOIN employee_permissions ep
                ON u.id = ep.user_id
        WHERE u.role = 'employee'
        GROUP BY u.id, u.name, u.email, u.role
        ORDER BY u.name`
    );

    return result.rows;
};

export const getEmployeeById = async (userId) => {
    const result = await pool.query(
        `SELECT
            u.id,
            u.name,
            u.email,
            u.role,
            COALESCE(
                ARRAY_AGG(
                    ep.permission ORDER BY ep.permission
                ) FILTER (
                    WHERE ep.permission IS NOT NULL
                ),
                ARRAY[]::varchar[]
            )AS permissions
        FROM users u
            LEFT JOIN employee_permissions ep
                on u.id = ep.user_id
        WHERE u.id = $1
            AND u.role = 'employee'
        GROUP BY u.id, u.name, u.email, u.role`,
        [userId]
    );

    return result.rows[0] || null;
};

// create employee from user and assign permissions
export const addEmployee = async (userId, permissions = []) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // make a user an employee
        const result = await client.query(
            `UPDATE users
            SET role = 'employee'
            WHERE id = $1
                AND role = 'user'
            RETURNING id`,
            [userId]
        );

        // verify the change
        if (result.rowCount !== 1) {
            await client.query('ROLLBACK');
            return false;
        }

        // remove any previously assigned permissions
        await client.query(
            `DELETE FROM employee_permissions
            WHERE user_id = $1`,
            [userId]
        );

        // assign selected permissions
        for (const permission of permissions) {
            await client.query(
                `INSERT INTO employee_permissions (
                user_id,
                permission
            )
            VALUES ($1, $2)`,
            [userId, permission]
            );
        }

        await client.query('COMMIT');

        return true;

    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
};

// update existing employee permissions
export const updateEmployeePermissions = async (
    userId, 
    permissions = []
) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // verify employee acct
        const result = await client.query(
            `SELECT id
            FROM users
            WHERE id = $1
                AND role = 'employee'
            FOR UPDATE`,
            [userId]
        );

        // verify they're an employee
        if (result.rowCount !== 1) {
            await client.query('ROLLBACK');
            return false;
        }

        // remove existing permissions
        await client.query(
            `DELETE FROM employee_permissions
            WHERE user_id = $1`,
            [userId]
        );

        // give them new permissions
        for (const permission of permissions) {
            await client.query(
                `INSERT INTO employee_permissions (
                user_id,
                permission
            )
            VALUES ($1, $2)`,
            [userId, permission]
            );
        }

        await client.query('COMMIT');

        return true;

    } catch (err) {
        await client.query('ROLLBACK');
        throw err;

    } finally {
        client.release();
    }
};

// remove employee role (and permissions)
export const removeEmployee = async (userId) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // demote employee to user
        const result = await client.query(
            `UPDATE users
            SET role = 'user'
            WHERE id = $1
                AND role = 'employee'
            RETURNING id`,
            [userId]
        );

        // verify they were removed
        if (result.rowCount !== 1) {
            await client.query('ROLLBACK');
            return false;
        }

        // remove employe permissions
        await client.query(
            `DELETE FROM employee_permissions
            WHERE user_id = $1`,
            [userId]
        );

        await client.query('COMMIT');

        return true;

    } catch (err) {
        await client.query('ROLLBACK');
        throw err;

    } finally {
        client.release();
    }
};