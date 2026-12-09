#include <cstdio>
int main(){ long long n; scanf("%lld",&n); const long long M=666013; long long a=0,b=0,c=1;
 if(n<2){puts("0");return 0;} for(long long i=3;i<=n;i++){ long long d=(a+b+c)%M; a=b; b=c; c=d; } printf("%lld\n",c); }
