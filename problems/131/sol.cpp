#include <cstdio>
int main(){long long d,p,T;scanf("%lld %lld %lld",&d,&p,&T);int y=0;while(d<T){d+=d*p/100;y++;}printf("%d\n",y);}
