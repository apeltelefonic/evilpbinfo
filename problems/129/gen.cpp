#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*7717);
if(t==1){puts("0 0 4 3\n2 1 6 5");return 0;}
if(t==2){puts("0 0 2 2\n2 0 4 2");return 0;}
if(t==3){puts("-1000000000 -1000000000 1000000000 1000000000\n-1000000000 -1000000000 1000000000 1000000000");return 0;}
if(t==4){puts("0 0 10 10\n3 3 5 5");return 0;}
if(t==5){puts("0 0 1 1\n5 5 6 6");return 0;}
long long L=t<8?20:1000000000;
for(int k=0;k<2;k++){long long x1=(long long)(r()%(2*L))-L,y1=(long long)(r()%(2*L))-L;long long x2=x1+1+(long long)(r()%(L-x1)),y2=y1+1+(long long)(r()%(L-y1));printf("%lld %lld %lld %lld\n",x1,y1,x2,y2);}}
