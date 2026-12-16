/* Zgodność wstecz: dawniej strona główna była stroną „potwierdzono adres e-mail”, więc linki z wiadomości Supabase
   (Site URL = …/LearnCode/) mogą wracać tutaj z parametrami logowania. Obsługuje je strona auth/callback/,
   która usuwa tokeny z paska adresu albo przekazuje kod do aplikacji — przenosimy tam parametry bez zmian. */
(function () {
  "use strict";
  var auth = /(?:^|[?&#])(?:code|error|error_code|error_description|access_token|refresh_token|token_hash|type)=/;
  if (auth.test(location.search) || auth.test(location.hash)) {
    location.replace("auth/callback/" + location.search + location.hash);
  }
})();
