#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*491);
const char*f[]={"","5 2","1 1","1 1000","5000 1","5000 1000","7 3"};if(t<=6){puts(f[t]);return 0;}
printf("%d %d\n",(int)(r()%5000)+1,(int)(r()%1000)+1);}
