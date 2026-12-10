#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*53);
if(t==1){puts("4\n12 18 6 24");return 0;}
if(t==2){puts("1\n1000000000000000000");return 0;}
if(t==3){puts("3\n7 7 7");return 0;}
int n=t<6?10:100000;printf("%d\n",n);
long long d=t==4?1:(long long)(r()%1000000)+1;if(t==9)d=999999999999LL;
for(int i=0;i<n;i++){long long m=r()%(1000000000000000000LL/d)+1;if(i%1000==0&&t>6)m=1;printf("%lld ",d*m);}puts("");}
