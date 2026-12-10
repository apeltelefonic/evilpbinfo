#include <cstdio>
int main(){long long n;scanf("%lld",&n);int s=0;while(n){if(n%3==0)n/=3;else n--;s++;}printf("%d\n",s);}
