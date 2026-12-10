#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*131);
if(t==1){puts("6 2\n7 2 9 4 4 1\n2 4\n5 6");return 0;}
int n=t<4?20:200000,q=n;long long L=t<4?10:t<6?1000:1000000000;
printf("%d %d\n",n,q);for(int i=0;i<n;i++)printf("%lld ",(long long)(r()%(2*L+1))-L);puts("");
for(int i=0;i<q;i++){long long a=(long long)(r()%(2*L+1))-L,b=(long long)(r()%(2*L+1))-L;if(a>b)swap(a,b);if(t==9)a=-L,b=L;printf("%lld %lld\n",a,b);}}
