# Database migrations

You never create or change tables by hand. Each change is a numbered file in this folder.
When the website uses the database (a form submission or opening the admin panel), any file
that has not run yet runs automatically, in number order, and is recorded in the
`tb_migrations` table so it never runs twice.

## Adding a change

1. Create the next number: `002_short_description.sql` (three digits, then a name).
2. Write the SQL. End each statement with `;` at the end of a line. Example:

   ```sql
   ALTER TABLE tb_submissions ADD COLUMN budget VARCHAR(60) NOT NULL DEFAULT '' AFTER service;
   ```

3. Upload it. The next request applies it.

Never edit or rename a file that has already run on the live site; add a new one instead.

## Migrations that need a check: use .php

A `.php` migration returns a function that receives the database connection:

```php
<?php
return function (PDO $pdo) {
    if (!tb_db_column_exists($pdo, 'tb_submissions', 'budget')) {
        $pdo->exec("ALTER TABLE tb_submissions ADD COLUMN budget VARCHAR(60) NOT NULL DEFAULT ''");
    }
};
```

## Checking from the command line (optional)

```
php includes/migrate.php
```

lists every migration as `[applied]` or `[pending]` and applies the pending ones.
