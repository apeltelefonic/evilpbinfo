#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*8081);
if(t==1){puts("4\n1 2 3 5");return 0;}
if(t==2){puts("3\n7 7 7");return 0;}
if(t==3){puts("1\n-5");return 0;}
int n=t<6?50:100000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x;if(t==9)x=(i==0)?1000000000:-1000000000;else if(t<6)x=(long long)(r()%21)-10;else x=(long long)(r()%2000000001)-1000000000;printf("%lld ",x);}puts("");}
