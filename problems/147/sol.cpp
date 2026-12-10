#include <cstdio>
int main(){long long n,p,e=0;scanf("%lld %lld",&n,&p);while(n){n/=p;e+=n;}printf("%lld\n",e);}
