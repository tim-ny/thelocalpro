export default defineAppConfig({
  ui: {
    button: {
      variants: {
        block: {
          true: {
            trailingIcon: 'ms-0',
          },
        },
      },
    },
    colors: {
      primary: 'blue',
      secondary: 'sky',
      neutral: 'neutral',
    },
    input: {
      defaultVariants: {
        color: 'neutral',
      },
    },
    select: {
      defaultVariants: {
        color: 'neutral',
      },
    },
    textarea: {
      defaultVariants: {
        color: 'neutral',
      },
    },
    selectMenu: {
      defaultVariants: {
        color: 'neutral',
      },
    },
    inputMenu: {
      defaultVariants: {
        color: 'neutral',
      },
    },
    inputNumber: {
      defaultVariants: {
        color: 'neutral',
      },
    },
    inputTags: {
      defaultVariants: {
        color: 'neutral',
      },
    },
    inputDate: {
      defaultVariants: {
        color: 'neutral',
      },
    },
    inputTime: {
      defaultVariants: {
        color: 'neutral',
      },
    },
    pinInput: {
      defaultVariants: {
        color: 'neutral',
      },
    },
    card: {
      compoundVariants: [
        {
          variant: 'outline',
          class: {
            root: 'ring-0 dark:ring shadow-xl shadow-black/5',
          },
        },
      ],
    },
  },
})
