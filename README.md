## lacuna

Lacuna wants to be the simplest, fastest, minimized way to manage images for websites.

## TODO List

### configuration

`/app/config/config.yaml`

```yaml
repo: /app/images/
port: 5173
admins:
    - name: admin
      secret: 123456
    - name: admin2
      secret: 888888
storage:
    sqlite:
        repo: /app/data/
tasks:
    auto_clean:
        enabled: true
        every:  7d
```

oauth with jwt

### database

using sqlite by default. and an image's field as below:

```
{
    id: string,
    name: string,
    mime_type: string,
    public: bool,
    check: bool,
    bin: true
}
```

### upload images

choose a image, calculate its hash, store it with hash as its name.

if the file with same hash exists, means there is already existing the image, the request will fail. 

- the default `id` will be sha-256 of image's content

- `name` is the image's name decided by user while uploading.

- `mime_type` will be the image's format

- if `public` is set to true, then others can visit by its hash with `domain/i/<hash>`

- if `check` is true, then when visitor visits the url, will check if the `public` field is true, otherwise will reject the request.

- if `bin` is true, then all the visits will be rejected like it's not existing. and it will be exactly removed if the timer is reached or being manully deleted by user.

### delete images

there's 2 delete.

the first one is a time based automated delete task.

the second one is manul removal by admin.

1. file will be removed without withdrawing.
2. related record will be deleted

### api

### /api/delete

```
{
    id: string,
}
```

return:

```json
{
    "code": 200,
    "status": "sucess"
}
```

api to delete file

### /api/upload

```
{
    name: string,
    extension: string,
    public: bool,
    check: bool,
}
```

return:

```json
{
    "code": 200,
    "status": "sucess"
}
```

### /api/update

```
{
    id: string,
    <field>: <new vaule>
}
```

return:

```json
{
    "code": 200,
    "status": "sucess"
}
```

### /api/search

```
{
    id: string,
    sql: string,
}
```

return:

```json
{
    "code": 200,
    "status": "sucess",
    "data": {...}
}
```
