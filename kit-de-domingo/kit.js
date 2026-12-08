// Kit de domingo · IA en mi aula. Los 25 prompts, en 5 bloques de 5.
// Para cambiar un prompt, edita su texto aquí. Lo que va entre [corchetes] se resalta solo.
window.KIT = [
  {
    key: 'planificar',
    title: 'Planificar tu semana',
    mins: 15,
    intro: 'Empieza por aquí: con la semana organizada, todo lo demás sale más rápido.',
    prompts: [
      {
        title: 'Tu semana en una tabla',
        use: 'Ver de un vistazo qué vas a hacer en cada clase.',
        prompt: `Actúa como profe de [materia] con un grupo de [edad o nivel].
Esta semana tengo [número] clases de [duración] minutos y debo cubrir [tema o unidad].

Organiza la semana en una tabla con estas columnas: clase, objetivo (qué podrán hacer al final), actividad principal y material necesario.
La última clase debe incluir un repaso corto.`,
        tip: 'Pídele «ahora en formato lista» si la vas a pegar en tu cuaderno de planificación.',
        guide: {
          example: `Actúa como profe de español con un grupo de adultos.
Esta semana tengo 3 clases de 60 minutos y debo cubrir el futuro simple para hablar de planes.

Organiza la semana en una tabla con estas columnas: clase, objetivo (qué podrán hacer al final), actividad principal y material necesario.
La última clase debe incluir un repaso corto.`,
          steps: [
            { title: 'Describe a tu grupo real', text: 'Añade la edad o el nivel de tus estudiantes. No es lo mismo preparar biología para adolescentes de quince años que inglés para primaria. Cuanto más se parezca la descripción a tu grupo, menos tendrás que corregir.' },
            { title: 'Escribe el tiempo que tienes de verdad', text: 'Si tu horario dice 60 minutos, pero entre que llegan y te organizas quedan 50, escribe 50. Si esta semana tienes un día sin clase, ajusta también el número de sesiones.' },
            { title: 'Di qué debes cubrir y para qué', text: 'No pongas solo el nombre del tema. Añade qué quieres que tus estudiantes puedan hacer con él. Por ejemplo: «el futuro simple para hablar de planes» o «las fracciones para repartir y comparar cantidades».' },
            { title: 'Pide la tabla y úsala como lista', text: 'Revisa especialmente la columna de materiales: ahí tienes lo que debes imprimir, buscar o preparar. Si tu colegio utiliza otro formato, cambia las columnas o pide: «Ahora en formato lista».' },
            { title: 'Revisa los objetivos y el repaso', text: 'Los objetivos deben describir algo que puedas observar, no solo «conocer» un tema. Comprueba que cada clase avance un poco y deja 10 o 15 minutos para repasar. Lo que no salga bien te sirve para ajustar la semana siguiente.' }
          ]
        },
      },
      {
        title: 'Una clase paso a paso',
        use: 'Tener el guion completo de una clase, minuto a minuto.',
        prompt: `Diseña una clase de [duración] minutos de [materia] sobre [tema] para [edad o nivel].
Objetivo: al final, mis estudiantes podrán [lo que podrán hacer].

Divídela en: inicio, explicación, práctica guiada, práctica individual y cierre.
Para cada parte indica qué hago yo, qué hacen ellos y cuántos minutos dura.`,
        tip: 'Escribe el objetivo con un verbo que se pueda observar: «explicar», «resolver», «comparar». «Entender» es demasiado vago.',
      },
      {
        title: 'Una unidad completa',
        use: 'Planificar varias semanas con un proyecto final que tenga sentido.',
        prompt: `Voy a dar una unidad de [número] semanas sobre [tema] en [materia], para [edad o nivel].
Contexto: [por ejemplo: grupo grande, pocos recursos, clases en línea].

Propón:
– máximo 4 objetivos de la unidad,
– qué temas veo cada semana,
– una tarea final que integre todo,
– cómo la voy a evaluar.`,
        tip: 'El contexto cambia todo. Cuanto más le cuentes de tu grupo real, menos tendrás que corregir.',
      },
      {
        title: 'Explicar un tema difícil',
        use: 'Ese tema que cada año cuesta explicar.',
        prompt: `Tengo que explicar [concepto] a estudiantes de [edad o nivel] que ya saben [lo que ya saben].

Dame:
– una explicación en 5 frases simples,
– una comparación con algo de la vida cotidiana,
– un ejemplo resuelto paso a paso,
– los 3 errores más comunes al aprenderlo.`,
        tip: 'Los «3 errores más comunes» son oro: úsalos para anticiparte antes de que aparezcan.',
      },
      {
        title: 'Inicio y cierre de clase',
        use: 'Que la clase arranque con energía y termine sabiendo quién entendió.',
        prompt: `Para mi clase de [materia] sobre [tema] con [edad o nivel], dame:
– 3 ideas para empezar en 5 minutos que despierten curiosidad,
– 3 ideas para cerrar en 5 minutos que me digan si entendieron.

Que no necesiten materiales ni tecnología.`,
        tip: 'Elige solo una de cada. Las demás te quedan guardadas para otras semanas.',
      },
    ],
  },
  {
    key: 'actividades',
    title: 'Crear actividades y dinámicas',
    mins: 15,
    intro: 'Para que tus estudiantes hagan, hablen y se muevan, no solo que escuchen.',
    prompts: [
      {
        title: 'Una actividad para cada formato',
        use: 'Variar la clase sin inventar todo desde cero.',
        prompt: `Dame 5 actividades para practicar [tema] en [materia] con [edad o nivel]:
una individual, una en parejas, una en grupos de 4, una en la que se muevan por el aula y una para hacer en casa.

Para cada una: instrucciones en máximo 4 pasos, duración y material necesario.`,
        tip: 'Si das clase online, cambia «se muevan por el aula» por «se levanten y busquen algo en su casa».',
      },
      {
        title: 'Un juego de repaso',
        use: 'Repasar antes de un examen sin que se aburran.',
        prompt: `Crea un juego de repaso de [duración] minutos sobre [tema] para [número] estudiantes de [edad o nivel].

Debe jugarse en equipos, sin tecnología, y las reglas deben poder explicarse en 1 minuto.
Incluye [número] preguntas o retos con sus respuestas.`,
        tip: 'Pide que las preguntas vayan de fácil a difícil: así todos los equipos suman puntos al principio.',
      },
      {
        title: 'Preguntas para debatir',
        use: 'Que opinen, argumenten y escuchen a los demás.',
        prompt: `Propón 5 preguntas para debatir sobre [tema] con [edad o nivel], de la más sencilla a la más polémica, sin que ninguna incomode a nadie.

Con la mejor, prepara una dinámica de debate de 20 minutos con roles: quien modera, quien defiende, quien se opone y quien toma notas.`,
        tip: 'Lee las preguntas antes de llevarlas: tú conoces a tu grupo y sabes qué temas son sensibles.',
      },
      {
        title: 'Un caso de la vida real',
        use: 'Responder al eterno «¿y esto para qué me sirve?».',
        prompt: `Escribe un caso de la vida real, de unas 150 palabras, en el que estudiantes de [edad o nivel] tengan que usar [tema o habilidad] para resolver un problema.

Añade 4 preguntas: 2 de comprensión y 2 que les hagan pensar o tomar una decisión.`,
        tip: 'Añade «les interesa [sus intereses]» y el caso conectará mucho más con tu grupo.',
      },
      {
        title: 'Renovar una actividad que aburre',
        use: 'Darle vida a esa actividad de siempre.',
        prompt: `Esta es una actividad que siempre hago y que aburre a mis estudiantes de [edad o nivel]:
[describe la actividad]

Propón 3 formas de hacerla más dinámica sin cambiar el objetivo y sin necesitar más tiempo de preparación.`,
        tip: 'Funciona igual de bien con ese ejercicio del libro de texto que ya no sabes cómo presentar.',
      },
    ],
  },
  {
    key: 'evaluar',
    title: 'Hacer exámenes y rúbricas',
    mins: 10,
    intro: 'Evaluar con criterio, en menos tiempo y con menos dudas de tus estudiantes.',
    prompts: [
      {
        title: 'Un examen corto completo',
        use: 'Tener un examen equilibrado con su hoja de respuestas.',
        prompt: `Crea un examen de [duración] minutos sobre [tema] para [edad o nivel].

Incluye: 5 preguntas de opción múltiple (4 opciones, una correcta), 3 de respuesta corta y 1 pregunta abierta de aplicación.
Ordénalas de menor a mayor dificultad y pon la hoja de respuestas al final.`,
        tip: 'Revisa siempre las respuestas: la IA a veces se equivoca, sobre todo en cálculos y fechas.',
      },
      {
        title: 'Una rúbrica clara',
        use: 'Evaluar un trabajo o proyecto sin que sea «a ojo».',
        prompt: `Crea una rúbrica para evaluar [tarea o proyecto] de estudiantes de [edad o nivel].
Usa [número] criterios y 4 niveles (Excelente, Bien, Suficiente, Necesita mejorar) en una tabla.

Cada descripción debe ser concreta y observable, en palabras que mis estudiantes entiendan.
Puntaje total: [puntaje].`,
        tip: 'Comparte la rúbrica antes de la tarea, no después. Así saben exactamente qué esperas.',
      },
      {
        title: 'Versión A y versión B',
        use: 'Evitar que se copien sin duplicar tu trabajo.',
        prompt: `Este es mi examen:
[pega aquí tu examen]

Crea una versión B con la misma dificultad, los mismos temas y el mismo formato, pero con datos, ejemplos y orden diferentes.`,
        tip: 'Pide también la hoja de respuestas de la versión B para corregir rápido.',
      },
      {
        title: 'Revisar mis preguntas',
        use: 'Detectar preguntas confusas antes de que lo note tu grupo.',
        prompt: `Revisa estas preguntas de examen para [edad o nivel]:
[pega aquí tus preguntas]

Dime cuáles son ambiguas, cuáles dan pistas de la respuesta y cuáles evalúan memoria en vez de comprensión.
Propón una versión mejorada de cada una.`,
        tip: 'Este es mi favorito: es como tener a un colega que te revisa el examen.',
      },
      {
        title: 'Ticket de salida',
        use: 'Saber en 3 minutos qué tienes que repasar.',
        prompt: `Dame 3 preguntas de ticket de salida para el final de mi clase sobre [tema] con [edad o nivel].

Deben responderse en 3 minutos en un papelito y ayudarme a saber quién entendió, quién tiene dudas y qué repaso en la próxima clase.`,
        tip: 'Lee los papelitos en 5 minutos y sepáralos en tres montones: lo tiene, casi, no lo tiene.',
      },
    ],
  },
  {
    key: 'adaptar',
    title: 'Adaptar para quien más lo necesita',
    mins: 10,
    intro: 'Material para estudiantes con dificultades (y para los que van más rápido).',
    prompts: [
      {
        title: 'Un texto en tres niveles',
        use: 'Que todo el grupo lea el mismo contenido, cada quien a su nivel.',
        prompt: `Adapta este texto a tres niveles de lectura: básico, intermedio y avanzado.
[pega aquí el texto]

Mantén las ideas principales.
En el nivel básico usa frases cortas, palabras comunes y explica las palabras difíciles entre paréntesis.`,
        tip: 'Lo uso muchísimo en mi clase de español, pero sirve igual para un texto de historia o de ciencias.',
      },
      {
        title: 'Una tarea en pasos pequeños',
        use: 'Ayudar a quien se bloquea frente a una tarea grande.',
        prompt: `Esta tarea es difícil para algunos de mis estudiantes de [edad o nivel]:
[describe la tarea]

Divídela en pasos muy pequeños, con una pregunta guía en cada paso.
Incluye el primer paso ya resuelto como ejemplo.`,
        tip: 'Entrega los pasos en una hoja aparte: quien no la necesita, sigue con la tarea original.',
      },
      {
        title: 'Una hoja de apoyo',
        use: 'Dar un «salvavidas» con lo esencial del tema.',
        prompt: `Mis estudiantes de [edad o nivel] van a estudiar [tema].

Crea una hoja de apoyo de una página con:
– las 8 palabras clave y su definición sencilla,
– un esquema que muestre cómo se relacionan las ideas,
– 3 preguntas para comprobar que lo entendieron.`,
        tip: 'Puedes dársela a todo el grupo: lo que ayuda a quien más le cuesta, suele ayudar a todos.',
      },
      {
        title: 'Ajustes para una necesidad concreta',
        use: 'Incluir a un estudiante sin preparar otra clase aparte.',
        prompt: `En mi clase de [materia] tengo un estudiante con [dificultad: por ejemplo, dislexia, TDAH, baja visión o poco dominio del idioma].
Esta es la actividad:
[describe la actividad]

Propón 5 ajustes concretos que pueda hacer sin preparar otra clase aparte, y cómo evaluarle de forma justa.`,
        tip: 'Nunca escribas su nombre ni datos personales. La IA no los necesita para ayudarte.',
      },
      {
        title: 'Retos para quienes terminan antes',
        use: 'Que los más rápidos no se aburran (ni distraigan al resto).',
        prompt: `En mi clase de [materia] sobre [tema], algunos estudiantes de [edad o nivel] terminan antes que el resto.

Dame 5 retos para profundizar en el tema (no más ejercicios de lo mismo), que puedan hacer solos en 10 a 15 minutos.`,
        tip: 'Ten los retos impresos en una carpeta: quien termina, va y elige uno.',
      },
    ],
  },
  {
    key: 'comunicar',
    title: 'Retroalimentación y mensajes a las familias',
    mins: 10,
    intro: 'Escribir con tacto y en minutos lo que antes te robaba la noche.',
    prompts: [
      {
        title: 'Retroalimentación a un trabajo',
        use: 'Comentarios útiles, no solo una nota.',
        prompt: `Actúa como profe de [materia]. Este es el trabajo de un estudiante de [edad o nivel] sobre [tarea]:
[pega aquí el trabajo, sin nombre]

Con estos criterios: [criterios o rúbrica], escribe una retroalimentación de máximo 120 palabras con 2 cosas que hizo bien, 1 cosa para mejorar con un ejemplo de cómo hacerlo y 1 pregunta que le haga pensar.
Tono cálido y directo.`,
        tip: 'Siempre borra el nombre antes de pegar el trabajo. Y lee el comentario antes de enviarlo.',
      },
      {
        title: 'Corregir los errores del grupo',
        use: 'Convertir los errores del examen en una mini clase.',
        prompt: `Estos son los errores que más se repitieron en el examen de [tema] de mi grupo de [edad o nivel]:
[lista de errores]

Prepara una mini clase de 10 minutos para corregirlos: explica cada error, por qué pasa y añade un ejercicio de 3 preguntas para practicar.`,
        tip: 'En vez de corregir lo mismo 30 veces en rojo, lo explicas una vez para todo el grupo.',
      },
      {
        title: 'Un aviso para las familias',
        use: 'Comunicar fechas y novedades de forma clara.',
        prompt: `Escribe un mensaje para las familias de mis estudiantes de [edad o nivel] sobre [tema: lo que trabajaremos este mes, una salida, una fecha de examen].

Máximo 100 palabras, tono cercano y profesional.
Destaca la información clave: [fecha, hora, qué deben traer].
Lo enviaré por [WhatsApp, correo o cuaderno].`,
        tip: '¿Trabajas con adultos? Cambia «las familias» por «mis estudiantes» y te sirve igual.',
      },
      {
        title: 'Un mensaje delicado',
        use: 'Hablar de un problema sin sonar a regaño.',
        prompt: `Necesito escribir a la familia de un estudiante sobre [situación: por ejemplo, bajo rendimiento, faltas o conducta].
Hechos concretos: [qué pasó, sin nombres].

Escribe un mensaje respetuoso de máximo 150 palabras que empiece con algo positivo, describa la situación con hechos (no juicios), proponga una acción concreta y termine invitando a conversar.`,
        tip: 'Si el estudiante es adulto, pide el mismo mensaje dirigido a él o ella directamente.',
      },
      {
        title: 'Comentarios para el informe de notas',
        use: 'Terminar los comentarios del boletín sin repetir siempre lo mismo.',
        prompt: `Escribe comentarios para el informe de notas de [materia], de máximo 40 palabras cada uno, para estos perfiles:
– [perfil 1: por ejemplo, participa mucho pero entrega tarde]
– [perfil 2]
– [perfil 3]

Cada comentario debe tener un logro, algo a mejorar y un consejo concreto.
Evita frases genéricas como «buen trabajo».`,
        tip: 'Describe perfiles, no personas: así no compartes datos y reutilizas los comentarios cada periodo.',
      },
    ],
  },
];
