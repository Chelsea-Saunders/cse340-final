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
            COALECE(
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
        GROUP BY u.id, u.name, u.email, u.role`
        [userId]
    );

    return result.rows[0] || null;
};