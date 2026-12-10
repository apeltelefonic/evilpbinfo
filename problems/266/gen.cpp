#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*751);
if(t==1){puts("5\n5 2 8 1 9");return 0;}
if(t==2){puts("1\n-7");return 0;}
int n=t<5?20:200000;printf("%d\n",n);
for(int i=0;i<n;i++)printf("%lld ",t==5?(long long)i:t==6?(long long)(n-i):t==7?(long long)(r()%3):t==8?(i%2?1000000000LL:-1000000000LL):(long long)(r()%2000000001)-1000000000);puts("");}
