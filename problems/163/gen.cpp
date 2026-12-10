#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*139);
if(t==1){puts("3 7\n2 3 7");return 0;}
if(t==2){puts("1 1000000000\n1000000000");return 0;}
if(t==3){puts("1 1\n1");return 0;}
int n=t<5?10:100000;long long m=t<5?100:t==9?1000000000:r()%1000000000+1;printf("%d %lld\n",n,m);
for(int i=0;i<n;i++){long long x=t==6?1:t<5?r()%10+1:t==7?r()%1000+1:r()%1000000000+1;printf("%lld ",x);}puts("");}
