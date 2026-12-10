#include <cstdio>
int main(){long long k,n;scanf("%lld %lld",&k,&n);long long p=1;while(1){printf("%lld ",p);if(p>n/k)break;p*=k;}puts("");}
