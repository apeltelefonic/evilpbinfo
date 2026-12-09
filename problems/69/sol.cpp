#include <cstdio>
typedef unsigned long long u;const u M=1000000007ULL;
int main(){u a,b;scanf("%llu %llu",&a,&b);a%=M;u r=1;while(b){if(b&1)r=r*a%M;a=a*a%M;b>>=1;}printf("%llu\n",r);}
