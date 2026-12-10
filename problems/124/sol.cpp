#include <cstdio>
int main(){long long n,c;scanf("%lld %lld",&n,&c);long long k=n/c+(n%c?1:0);printf("%lld %lld\n",k,k*c-n);}
