import { createSignal } from 'solid-js';
import { login } from '../api/api';
import { TextField, TextFieldInput, TextFieldLabel } from '../components/ui/text-field';
import { Button } from '../components/ui/button';
import { showToast } from '../components/ui/toast';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import Header from '../components/Header';

export default function Login() {
  const [username, setUsername] = createSignal('');
  const [password, setPassword] = createSignal('');

  const handleLogin = (e: Event) => {
    e.preventDefault();
    login({ username: username(), password: password() }).then(res => {
      showToast({ title: 'Login success' });
      localStorage.setItem("token", res.token);
    }).catch(_ => {
      showToast({ title: 'Login failed. Invalid username or password.' });
    })
  };


  return (
    <div class="h-screen w-screen grid grid-cols-1 place-items-center">
      <Header />
      <Card class='h-[80%] w-[70%] p-2 grid grid-cols-1 place-items-center'>
        <div class="-translate-y-10">
          <CardHeader>
            <label class="text-3xl font-bold text-foreground -translate-y-10">Welcome to Lacuna</label>
          </CardHeader>
          <CardContent class="grid grid-cols-1 place-items-center">
            <form onSubmit={handleLogin} class="grid grid-cols-1 place-items-center gap-6 w-full scale-110">
              <TextField class="grid grid-cols-1 gap-3">
                <TextFieldLabel>
                  Username
                </TextFieldLabel>
                <TextFieldInput
                  id="username"
                  type="text"
                  placeholder="Enter UserName..."
                  value={username()}
                  onInput={(e) => setUsername(e.currentTarget.value)}
                  required
                />
              </TextField>

              <TextField class="grid grid-cols-1 gap-3">
                <TextFieldLabel>
                  Password
                </TextFieldLabel>
                <TextFieldInput
                  id="password"
                  type="password"
                  placeholder="Enter Password..."
                  value={password()}
                  onInput={(e) => setPassword(e.currentTarget.value)}
                  required
                />
              </TextField>

              <Button
                type="submit"
              >
                Authenticate
              </Button>
            </form>
          </CardContent>
        </div>
      </Card>
    </div >
  );
}
