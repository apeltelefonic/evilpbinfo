#include <cstdio>
int main(){long long n;scanf("%lld",&n);int s=0;while(n>9){long long x=0;while(n){x+=n%10;n/=10;}n=x;s++;}printf("%lld %d\n",n,s);}
