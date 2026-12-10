#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*877);
if(t==1){puts("3\n3 7\n10 13\n14 7");return 0;}
long long pr[]={2,3,5,7,13,97,1000000007,998244353,1999999973,1000003};
int q=t<4?50:100000;printf("%d\n",q);
for(int i=0;i<q;i++){long long p=pr[t==8?6:t==9?8:r()%10],a=r()%(t==3?50:1000000000000000001ULL);if(t==2)a=i%7,p=7;if(t==7&&i%3==0)a=p*(long long)(r()%1000);printf("%lld %lld\n",a,p);}}
