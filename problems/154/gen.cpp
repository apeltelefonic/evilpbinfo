#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*97);
if(t==1){puts("4\n1 2 3 4");return 0;}
if(t==2){puts("1\n1000000000");return 0;}
int n=t<5?30:100000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x=t==9?1000000000:(long long)(r()%2000000001)-1000000000;printf("%lld ",x);}puts("");}
